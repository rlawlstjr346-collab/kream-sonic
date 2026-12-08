import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CROSSFADE_DURATION_SEC,
  buildEqualPowerCurves,
} from '../src/audio/crossfadeMath';
import { SCENES, SKUS } from '../src/data/catalog';
import type { AcousticMode } from '../src/types/sonic';

const ROOT = path.resolve(__dirname, '..');
const AUDIO_ROOT = path.join(ROOT, 'public', 'audio', 'hats');
const MODES: AcousticMode[] = ['anc_off', 'anc_on', 'transparency'];

interface ParsedWav {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  frames: number;
  mono: Float32Array;
}

function parseWav16(filePath: string): ParsedWav {
  const buf = fs.readFileSync(filePath);
  expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
  expect(buf.toString('ascii', 8, 12)).toBe('WAVE');

  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const bitsPerSample = buf.readUInt16LE(34);
  const dataSize = buf.readUInt32LE(40);
  const bytesPerFrame = channels * (bitsPerSample / 8);
  const frames = Math.floor(dataSize / bytesPerFrame);

  const mono = new Float32Array(frames);
  let off = 44;
  for (let i = 0; i < frames; i++) {
    const l = buf.readInt16LE(off) / 32768;
    const r = channels > 1 ? buf.readInt16LE(off + 2) / 32768 : l;
    mono[i] = 0.5 * (l + r);
    off += bytesPerFrame;
  }

  return { sampleRate, channels, bitsPerSample, frames, mono };
}

function computeRmsDb(samples: Float32Array): number {
  let sq = 0;
  for (let i = 0; i < samples.length; i++) sq += samples[i] * samples[i];
  const rms = Math.sqrt(sq / samples.length);
  return 20 * Math.log10(Math.max(rms, 1e-12));
}

/** Exact DFT band power over selected frequency bins (20–250 Hz) using Hann-windowed 4096-sample frames */
function computeLowBandEnergyDb(samples: Float32Array, sampleRate: number): number {
  const winLen = 4096;
  const start = Math.floor(samples.length * 0.25);
  const minBin = Math.max(2, Math.floor((20 * winLen) / sampleRate));
  const maxBin = Math.ceil((250 * winLen) / sampleRate);

  let bandPower = 0;
  for (let k = minBin; k <= maxBin; k++) {
    let re = 0;
    let im = 0;
    const omega = (2 * Math.PI * k) / winLen;
    for (let n = 0; n < winLen; n++) {
      const w = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (winLen - 1)));
      const x = samples[start + n] * w;
      re += x * Math.cos(omega * n);
      im -= x * Math.sin(omega * n);
    }
    bandPower += (re * re + im * im) / (winLen * winLen);
  }
  return 10 * Math.log10(Math.max(bandPower, 1e-15));
}

describe('SONIC. Offline 4097-tap FIR Audio Assets (48 WAVs)', () => {
  it('contains all 48 baked 16-bit 44.1kHz stereo WAVs with identical sample length & non-silent RMS', () => {
    let totalFiles = 0;
    let expectedFrames: number | null = null;

    for (const sku of SKUS) {
      for (const scene of SCENES) {
        const modeFrames: number[] = [];
        for (const mode of MODES) {
          const wavPath = path.join(AUDIO_ROOT, sku.id, scene.id, `${mode}.wav`);
          expect(fs.existsSync(wavPath), `Missing WAV: ${wavPath}`).toBe(true);

          const wav = parseWav16(wavPath);
          expect(wav.sampleRate).toBe(44100);
          expect(wav.channels).toBe(2);
          expect(wav.bitsPerSample).toBe(16);

          if (expectedFrames === null) expectedFrames = wav.frames;
          expect(wav.frames).toBe(expectedFrames);
          modeFrames.push(wav.frames);

          const rmsDb = computeRmsDb(wav.mono);
          expect(rmsDb, `Silent WAV detected at ${wavPath}: ${rmsDb} dBFS`).toBeGreaterThan(-55);
          expect(rmsDb).toBeLessThan(-1);
          totalFiles++;
        }
        expect(new Set(modeFrames).size).toBe(1);
      }
    }

    expect(totalFiles).toBe(48);
    expect(expectedFrames).toBe(Math.round(44100 * 6.5));
  });

  it('physically attenuates low-frequency energy (20-250 Hz) in ANC ON compared to ANC OFF across all SKUs and scenes', () => {
    for (const sku of SKUS) {
      for (const scene of SCENES) {
        const offWav = parseWav16(path.join(AUDIO_ROOT, sku.id, scene.id, 'anc_off.wav'));
        const onWav = parseWav16(path.join(AUDIO_ROOT, sku.id, scene.id, 'anc_on.wav'));

        const offLowDb = computeLowBandEnergyDb(offWav.mono, offWav.sampleRate);
        const onLowDb = computeLowBandEnergyDb(onWav.mono, onWav.sampleRate);
        const attenuationDb = offLowDb - onLowDb;

        if (scene.id === 'music') {
          // Music scene carries active music stem + reduced ambient noise floor
          expect(
            attenuationDb,
            `Expected measurable low-band reduction on ${sku.id}/${scene.id}, got ${attenuationDb.toFixed(2)} dB`
          ).toBeGreaterThan(0.5);
        } else {
          // Pure environmental HATS scenes must show strong low-frequency ANC attenuation (>= 10 dB)
          expect(
            attenuationDb,
            `Expected strong low-band ANC attenuation on ${sku.id}/${scene.id}, got ${attenuationDb.toFixed(2)} dB`
          ).toBeGreaterThan(10);
        }
      }
    }
  });
});

describe('Equal-Power Crossfade Math (20ms cos/sin)', () => {
  it('preserves constant power sum (fadeIn^2 + fadeOut^2 === 1.0) at every step', () => {
    expect(CROSSFADE_DURATION_SEC).toBe(0.02);
    const { fadeIn, fadeOut } = buildEqualPowerCurves(128);
    expect(fadeIn.length).toBe(128);
    expect(fadeOut.length).toBe(128);
    expect(fadeIn[0]).toBe(0);
    expect(fadeIn[127]).toBe(1);
    expect(fadeOut[0]).toBe(1);
    expect(fadeOut[127]).toBe(0);

    for (let i = 0; i < fadeIn.length; i++) {
      const powerSum = fadeIn[i] * fadeIn[i] + fadeOut[i] * fadeOut[i];
      expect(powerSum).toBeCloseTo(1.0, 5);
    }
  });
});

describe('Verified KREAM SKU URLs & Sources Manifest Integrity', () => {
  const VERIFIED_IDS = ['348143', '539228', '699225', '508272'];

  it('maps every SKU to its verified real kream.co.kr/products/<id> URL', () => {
    expect(SKUS.map((s) => s.id)).toEqual(VERIFIED_IDS);
    for (const sku of SKUS) {
      expect(sku.kreamUrl).toBe(`https://kream.co.kr/products/${sku.id}`);
      const imgPath = path.join(ROOT, 'public', sku.imagePath.replace(/^\//, ''));
      expect(fs.existsSync(imgPath), `Missing processed product image: ${imgPath}`).toBe(true);
    }
  });

  it('records valid URLs, licenses, and SHA-256 digests in sources-manifest.json', () => {
    const manifestPath = path.join(ROOT, 'sources-manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.audio).toHaveLength(4);
    expect(manifest.images).toHaveLength(4);

    for (const entry of [...manifest.audio, ...manifest.images]) {
      expect(entry.url).toMatch(/^https:\/\/upload\.wikimedia\.org\//);
      expect(typeof entry.license).toBe('string');
      expect(entry.license.length).toBeGreaterThan(2);
      expect(entry.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(entry.bytes).toBeGreaterThan(10000);
    }
  });
});
