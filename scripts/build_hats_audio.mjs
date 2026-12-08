#!/usr/bin/env node
/**
 * SONIC. Offline 4097-Tap Linear-Phase FIR Audio Baker
 *
 * Reads verified CC0 / Public Domain field recordings from assets/raw/,
 * trims each into a zero-crossing seamless 6.500s stereo loop (44.1 kHz),
 * synthesizes 4097-tap odd-symmetric linear-phase FIR kernels from
 * src/data/hats-curves.json, and applies circular FFT convolution so that
 * all 3 modes (anc_off, anc_on, transparency) for every (sku, scene) share:
 *   - 100% identical sample length (286,650 stereo frames)
 *   - 0-sample phase drift (group delay compensated)
 *   - Click-free loop seam
 *
 * Output contract: public/audio/hats/{skuId}/{sceneId}/{mode}.wav (16-bit PCM stereo)
 * Production Drop-in: Certified HATS lab WAV files replace these files 1:1 with zero code changes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'assets', 'raw');
const OUT_ROOT = path.join(ROOT, 'public', 'audio', 'hats');
const CURVES = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'hats-curves.json'), 'utf8'));

const SR = CURVES.sampleRate; // 44100
const LOOP_SECONDS = CURVES.loopSeconds; // 6.5
const LOOP_FRAMES = Math.round(SR * LOOP_SECONDS); // 286650
const FIR_TAPS = CURVES.firTaps; // 4097
const HALF_TAPS = (FIR_TAPS - 1) / 2; // 2048
const MODES = ['anc_off', 'anc_on', 'transparency'];

/** Iterative in-place Radix-2 Cooley-Tukey FFT */
function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

/** Decode arbitrary audio file to stereo 44.1kHz Float32Array [L, R] via ffmpeg */
function decodeStereoFloat32(filePath) {
  const raw = execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-i', filePath,
      '-ac', '2',
      '-ar', String(SR),
      '-f', 'f32le',
      '-acodec', 'pcm_f32le',
      'pipe:1',
    ],
    { maxBuffer: 256 * 1024 * 1024 }
  );
  const floats = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4));
  const frames = Math.floor(floats.length / 2);
  const L = new Float32Array(frames);
  const R = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    L[i] = floats[i * 2];
    R[i] = floats[i * 2 + 1];
  }
  return { L, R, frames };
}

/** Select the richest steady energy window and splice a zero-crossing seamless loop */
function buildSeamlessLoop(audio, sceneId) {
  const overlap = Math.round(SR * 0.16); // 160ms equal-power loop overlap
  const need = LOOP_FRAMES + overlap;
  const { L, R, frames } = audio;

  // Pick optimal steady high-energy start offset (skip quiet intro/outro)
  let bestStart = 0;
  if (frames > need + SR * 2) {
    const step = Math.round(SR * 0.5);
    const minStart = sceneId === 'music' ? Math.min(Math.round(SR * 32), Math.floor(frames * 0.25)) : Math.round(SR * 2);
    const maxStart = frames - need - Math.round(SR * 1);
    let bestScore = -Infinity;
    for (let s = minStart; s < maxStart; s += step) {
      let sumSq = 0;
      let minSeg = Infinity;
      let maxSeg = 0;
      const chunks = 8;
      const chunkLen = Math.floor(LOOP_FRAMES / chunks);
      for (let c = 0; c < chunks; c++) {
        let cSq = 0;
        const base = s + c * chunkLen;
        for (let i = 0; i < chunkLen; i += 8) {
          const v = 0.5 * (L[base + i] + R[base + i]);
          cSq += v * v;
        }
        const rms = Math.sqrt(cSq / (chunkLen / 8));
        sumSq += rms;
        if (rms < minSeg) minSeg = rms;
        if (rms > maxSeg) maxSeg = rms;
      }
      const meanRms = sumSq / chunks;
      const steadiness = minSeg / (maxSeg + 1e-6);
      const score = meanRms * (0.4 + 0.6 * steadiness);
      if (score > bestScore) {
        bestScore = score;
        bestStart = s;
      }
    }
  }

  // Refine bestStart to a rising zero-crossing on Left channel (within ±1024 samples)
  let zStart = bestStart;
  const searchEnd = Math.min(frames - need - 2, bestStart + 1024);
  for (let i = Math.max(1, bestStart); i < searchEnd; i++) {
    if (L[i - 1] <= 0 && L[i] > 0) {
      zStart = i;
      break;
    }
  }

  const outL = new Float32Array(LOOP_FRAMES);
  const outR = new Float32Array(LOOP_FRAMES);
  for (let i = 0; i < LOOP_FRAMES; i++) {
    const idx = (zStart + i) % frames;
    outL[i] = L[idx];
    outR[i] = R[idx];
  }

  // Equal-power overlap-add tail into head for 100% click-free wrap-around
  for (let i = 0; i < overlap; i++) {
    const t = i / overlap;
    const wHead = Math.sin(t * Math.PI * 0.5);
    const wTail = Math.cos(t * Math.PI * 0.5);
    const tailIdx = (zStart + LOOP_FRAMES + i) % frames;
    outL[i] = outL[i] * wHead + L[tailIdx] * wTail;
    outR[i] = outR[i] * wHead + R[tailIdx] * wTail;
  }

  // Remove DC offset and normalize RMS to -15.5 dBFS (with peak ceiling -1.5 dBFS)
  let meanL = 0, meanR = 0;
  for (let i = 0; i < LOOP_FRAMES; i++) { meanL += outL[i]; meanR += outR[i]; }
  meanL /= LOOP_FRAMES;
  meanR /= LOOP_FRAMES;

  let sq = 0;
  for (let i = 0; i < LOOP_FRAMES; i++) {
    outL[i] -= meanL;
    outR[i] -= meanR;
    sq += outL[i] * outL[i] + outR[i] * outR[i];
  }
  const rms = Math.sqrt(sq / (LOOP_FRAMES * 2)) + 1e-9;
  const targetRms = Math.pow(10, -15.5 / 20);
  let gain = targetRms / rms;

  let peak = 0;
  for (let i = 0; i < LOOP_FRAMES; i++) {
    peak = Math.max(peak, Math.abs(outL[i] * gain), Math.abs(outR[i] * gain));
  }
  const maxPeak = Math.pow(10, -1.5 / 20);
  if (peak > maxPeak) gain *= maxPeak / peak;

  for (let i = 0; i < LOOP_FRAMES; i++) {
    outL[i] *= gain;
    outR[i] *= gain;
  }

  return { L: outL, R: outR };
}

/** Synthesize 4097-tap odd-symmetric Linear-Phase FIR kernel from [freqHz, gainDb] control points */
function designLinearPhaseFIR(points) {
  const fftSize = 8192; // >= 2 * FIR_TAPS
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);

  const interpDb = (freq) => {
    if (freq <= points[0][0]) return points[0][1];
    const last = points[points.length - 1];
    if (freq >= last[0]) return last[1];
    for (let i = 0; i < points.length - 1; i++) {
      const [f0, g0] = points[i];
      const [f1, g1] = points[i + 1];
      if (freq >= f0 && freq <= f1) {
        // Log-frequency interpolation for smooth psychoacoustic slopes
        const lf0 = Math.log(Math.max(f0, 10));
        const lf1 = Math.log(Math.max(f1, 10));
        const lf = Math.log(Math.max(freq, 10));
        const alpha = lf1 === lf0 ? 0 : (lf - lf0) / (lf1 - lf0);
        return g0 + (g1 - g0) * alpha;
      }
    }
    return 0;
  };

  // Fill Hermitian-symmetric zero-phase magnitude response
  const nyquistBin = fftSize / 2;
  for (let k = 0; k <= nyquistBin; k++) {
    const freq = (k * SR) / fftSize;
    const db = interpDb(freq);
    const mag = Math.pow(10, db / 20);
    re[k] = mag;
    if (k > 0 && k < nyquistBin) {
      re[fftSize - k] = mag;
    }
  }

  // Inverse FFT -> zero-phase impulse response
  fft(re, im, true);

  // Shift by +HALF_TAPS and apply 4097-point Blackman window -> exact linear-phase symmetric FIR
  const kernel = new Float64Array(FIR_TAPS);
  for (let n = 0; n < FIR_TAPS; n++) {
    const srcIdx = (n - HALF_TAPS + fftSize) % fftSize;
    const w =
      0.42 -
      0.5 * Math.cos((2 * Math.PI * n) / (FIR_TAPS - 1)) +
      0.08 * Math.cos((4 * Math.PI * n) / (FIR_TAPS - 1));
    kernel[n] = re[srcIdx] * w;
  }
  return kernel;
}

/**
 * Exact circular linear-phase FIR convolution via Overlap-Add FFT.
 * Compensates the exact HALF_TAPS (2048) linear-phase group delay so output is
 * 0-sample phase-aligned with the input loop and wraps seamlessly at LOOP_FRAMES.
 */
function convolveCircularZeroDelay(signal, kernel) {
  const N = signal.length;
  const blockSize = 16384;
  const hop = blockSize - FIR_TAPS + 1;

  // Precompute kernel FFT
  const hRe = new Float64Array(blockSize);
  const hIm = new Float64Array(blockSize);
  for (let i = 0; i < FIR_TAPS; i++) hRe[i] = kernel[i];
  fft(hRe, hIm, false);

  // Extended circular input: [tail HALF_TAPS] + [signal N] + [head HALF_TAPS]
  const extLen = N + FIR_TAPS - 1;
  const ext = new Float64Array(extLen);
  for (let i = 0; i < HALF_TAPS; i++) {
    ext[i] = signal[N - HALF_TAPS + i];
  }
  for (let i = 0; i < N; i++) {
    ext[HALF_TAPS + i] = signal[i];
  }
  for (let i = 0; i < HALF_TAPS; i++) {
    ext[HALF_TAPS + N + i] = signal[i];
  }

  const conv = new Float64Array(extLen + FIR_TAPS - 1);
  const xRe = new Float64Array(blockSize);
  const xIm = new Float64Array(blockSize);

  for (let pos = 0; pos < extLen; pos += hop) {
    xRe.fill(0);
    xIm.fill(0);
    const len = Math.min(hop, extLen - pos);
    for (let i = 0; i < len; i++) xRe[i] = ext[pos + i];
    fft(xRe, xIm, false);

    // Complex multiply
    for (let k = 0; k < blockSize; k++) {
      const r = xRe[k] * hRe[k] - xIm[k] * hIm[k];
      const im = xRe[k] * hIm[k] + xIm[k] * hRe[k];
      xRe[k] = r;
      xIm[k] = im;
    }
    fft(xRe, xIm, true);

    for (let i = 0; i < blockSize; i++) {
      if (pos + i < conv.length) conv[pos + i] += xRe[i];
    }
  }

  // Group delay of FIR is HALF_TAPS, and ext started HALF_TAPS early -> exact aligned slice starts at 2 * HALF_TAPS
  const out = new Float32Array(N);
  const startOffset = HALF_TAPS * 2;
  for (let i = 0; i < N; i++) {
    out[i] = conv[startOffset + i];
  }
  return out;
}

/** Write 16-bit PCM Stereo WAV file */
function writeStereoWav16(filePath, L, R) {
  const N = L.length;
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = SR * blockAlign;
  const dataSize = N * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(bitsPerSample, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < N; i++) {
    const cl = Math.max(-1, Math.min(1, L[i]));
    const cr = Math.max(-1, Math.min(1, R[i]));
    buf.writeInt16LE(Math.round(cl * 32767), offset);
    buf.writeInt16LE(Math.round(cr * 32767), offset + 2);
    offset += 4;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
}

function buildMusicSignaturePoints(sig) {
  return [
    [0, sig.low * 0.7],
    [80, sig.low],
    [220, sig.low * 0.65],
    [500, sig.mid],
    [1500, sig.mid],
    [4000, sig.high * 0.7],
    [10000, sig.high],
    [22050, sig.high * 0.8],
  ];
}

function main() {
  console.log(`=== SONIC. Offline ${FIR_TAPS}-tap Linear-Phase FIR Audio Baker ===`);
  console.log(`Target: ${CURVES.skus.length} SKUs x ${CURVES.scenes.length} Scenes x ${MODES.length} Modes = ${CURVES.skus.length * CURVES.scenes.length * MODES.length} WAV files`);
  console.log(`Format: ${SR} Hz, 16-bit PCM Stereo, ${LOOP_SECONDS.toFixed(3)}s (${LOOP_FRAMES} frames)\n`);

  // 1. Decode and build seamless master loops for all 4 scenes
  const masterLoops = {};
  for (const scene of CURVES.scenes) {
    const rawPath = path.join(RAW_DIR, scene.sourceFile);
    if (!fs.existsSync(rawPath)) {
      throw new Error(`Missing raw source audio: ${rawPath}`);
    }
    const decoded = decodeStereoFloat32(rawPath);
    masterLoops[scene.id] = buildSeamlessLoop(decoded, scene.id);
    console.log(`[Master Loop] ${scene.id.padEnd(7)} <- ${scene.sourceFile} (${(decoded.frames / SR).toFixed(1)}s raw -> ${LOOP_SECONDS.toFixed(1)}s seamless)`);
  }

  // 2. Bake 48 phase-aligned WAVs
  let count = 0;
  for (const sku of CURVES.skus) {
    const kernels = {
      anc_off: designLinearPhaseFIR(sku.firPoints.anc_off),
      anc_on: designLinearPhaseFIR(sku.firPoints.anc_on),
      transparency: designLinearPhaseFIR(sku.firPoints.transparency),
      musicSig: designLinearPhaseFIR(buildMusicSignaturePoints(sku.musicSignatureDb)),
    };

    for (const scene of CURVES.scenes) {
      const master = masterLoops[scene.id];

      if (scene.id === 'music') {
        // Music scene: Realistic commute listening = SKU-voiced music stem + ambient subway floor filtered by mode FIR!
        // Ensures authentic tonal character AND verifiable low-band attenuation (ANC ON < ANC OFF).
        const ambMaster = masterLoops.subway;
        const musL = convolveCircularZeroDelay(master.L, kernels.musicSig);
        const musR = convolveCircularZeroDelay(master.R, kernels.musicSig);

        for (const mode of MODES) {
          const ambL = convolveCircularZeroDelay(ambMaster.L, kernels[mode]);
          const ambR = convolveCircularZeroDelay(ambMaster.R, kernels[mode]);

          const outL = new Float32Array(LOOP_FRAMES);
          const outR = new Float32Array(LOOP_FRAMES);
          const musicGain = mode === 'transparency' ? 0.65 : 0.72;
          const ambGain = 0.75; // Clearly audible low-end rumble in ANC OFF, vanished in ANC ON
          for (let i = 0; i < LOOP_FRAMES; i++) {
            outL[i] = Math.tanh((musL[i] * musicGain + ambL[i] * ambGain) * 1.0);
            outR[i] = Math.tanh((musR[i] * musicGain + ambR[i] * ambGain) * 1.0);
          }
          const outPath = path.join(OUT_ROOT, sku.id, scene.id, `${mode}.wav`);
          writeStereoWav16(outPath, outL, outR);
          count++;
        }
      } else {
        // Pure environmental HATS attenuation scene (subway, cafe, cabin)
        for (const mode of MODES) {
          const outL = convolveCircularZeroDelay(master.L, kernels[mode]);
          const outR = convolveCircularZeroDelay(master.R, kernels[mode]);
          // Gentle makeup +4.5 dB uniformly across all 3 modes so ANC ON remains comfortably audible on consumer laptops
          const uniformMakeup = Math.pow(10, 4.5 / 20);
          for (let i = 0; i < LOOP_FRAMES; i++) {
            outL[i] = Math.max(-0.98, Math.min(0.98, outL[i] * uniformMakeup));
            outR[i] = Math.max(-0.98, Math.min(0.98, outR[i] * uniformMakeup));
          }
          const outPath = path.join(OUT_ROOT, sku.id, scene.id, `${mode}.wav`);
          writeStereoWav16(outPath, outL, outR);
          count++;
        }
      }
    }
    console.log(`[Baked SKU] ${sku.id} (${sku.shortName}) -> 12 WAVs complete`);
  }

  console.log(`\nSuccessfully baked ${count} phase-aligned 4097-tap FIR WAV files into public/audio/hats/`);
}

main();
