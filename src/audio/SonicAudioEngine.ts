import type { AcousticMode, SceneId, SkuId, ThreeBandSnapshot } from '../types/sonic';
import {
  CROSSFADE_DURATION_SEC,
  buildEqualPowerCurves,
  computeDeltaDb,
  computeThreeBandPowerFromDb,
  powerToVisualLevel,
} from './crossfadeMath';

const MODES: AcousticMode[] = ['anc_off', 'anc_on', 'transparency'];

interface ModeBranch {
  source: AudioBufferSourceNode;
  gain: GainNode;
  analyser: AnalyserNode;
  freqBuf: Float32Array<ArrayBuffer>;
}

interface DecodedTrio {
  anc_off: AudioBuffer;
  anc_on: AudioBuffer;
  transparency: AudioBuffer;
}

export function getAudioAssetUrl(skuId: SkuId, sceneId: SceneId, mode: AcousticMode): string {
  return `/audio/hats/${skuId}/${sceneId}/${mode}.wav`;
}

/**
 * Zero-runtime-EQ Web Audio playback engine for pre-baked 4097-tap FIR WAV stems.
 * - Lazy-loads ONLY the active (sku, scene) 3-mode trio on demand (with LRU memory cache).
 * - Starts all 3 AudioBufferSourceNodes at the identical t0 timestamp for 0-sample phase lock.
 * - Crossfades modes in 20ms using cos/sin equal-power curves (0ms rewind, 0 click).
 * - Exposes simultaneous live AnalyserNode readings for ANC OFF (Ghost Baseline) vs Active Mode.
 */
export class SonicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private branches: Record<AcousticMode, ModeBranch> | null = null;
  private cache = new Map<string, Promise<DecodedTrio>>();
  private curves = buildEqualPowerCurves(128);

  private activeMode: AcousticMode = 'anc_off';
  private activeKey: string | null = null;
  private playing = false;
  private startTime = 0;
  private loopDuration = 6.5;
  private volume = 0.85;
  private loadSeq = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -3;
      this.compressor.knee.value = 6;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.1;

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private async fetchAndDecodeTrio(skuId: SkuId, sceneId: SceneId): Promise<DecodedTrio> {
    const key = `${skuId}:${sceneId}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const ctx = this.ensureContext();
    const promise = (async (): Promise<DecodedTrio> => {
      const decodeMode = async (mode: AcousticMode): Promise<AudioBuffer> => {
        const url = getAudioAssetUrl(skuId, sceneId, mode);
        const resp = await fetch(url);
        if (!resp.ok) {
          throw new Error(`Audio fetch failed (${resp.status}): ${url}`);
        }
        const arrBuf = await resp.arrayBuffer();
        return ctx.decodeAudioData(arrBuf);
      };
      const [anc_off, anc_on, transparency] = await Promise.all([
        decodeMode('anc_off'),
        decodeMode('anc_on'),
        decodeMode('transparency'),
      ]);
      return { anc_off, anc_on, transparency };
    })();

    this.cache.set(key, promise);
    promise.catch(() => this.cache.delete(key));
    return promise;
  }

  /** Priority prefetch for current (sku, scene) without starting playback */
  public async preload(skuId: SkuId, sceneId: SceneId): Promise<void> {
    await this.fetchAndDecodeTrio(skuId, sceneId);
  }

  public async play(skuId: SkuId, sceneId: SceneId, mode: AcousticMode): Promise<void> {
    const seq = ++this.loadSeq;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const trio = await this.fetchAndDecodeTrio(skuId, sceneId);
    // Abort stale load if user switched SKU/scene mid-flight
    if (seq !== this.loadSeq) return;

    this.teardownBranches();

    const t0 = ctx.currentTime + 0.04;
    const master = this.masterGain!;
    const newBranches = {} as Record<AcousticMode, ModeBranch>;

    for (const m of MODES) {
      const src = ctx.createBufferSource();
      src.buffer = trio[m];
      src.loop = true;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(m === mode ? 1 : 0, t0);

      // Branch topology: source -> analyser (always hot for ghost baseline!) -> gain -> master
      src.connect(analyser);
      analyser.connect(gain);
      gain.connect(master);

      src.start(t0);

      newBranches[m] = {
        source: src,
        gain,
        analyser,
        freqBuf: new Float32Array(new ArrayBuffer(analyser.frequencyBinCount * 4)),
      };
    }

    this.branches = newBranches;
    this.activeMode = mode;
    this.activeKey = `${skuId}:${sceneId}`;
    this.startTime = t0;
    this.loopDuration = trio.anc_off.duration || 6.5;
    this.playing = true;
  }

  /**
   * 0ms rewind, 20ms equal-power cos/sin crossfade between simultaneously looping stems.
   */
  public setMode(nextMode: AcousticMode): void {
    const prevMode = this.activeMode;
    this.activeMode = nextMode;

    if (!this.ctx || !this.branches || !this.playing || prevMode === nextMode) {
      return;
    }

    const now = this.ctx.currentTime;
    for (const m of MODES) {
      const g = this.branches[m].gain.gain;
      g.cancelScheduledValues(now);
      if (m === nextMode) {
        g.setValueAtTime(g.value, now);
        g.setValueCurveAtTime(this.curves.fadeIn, now, CROSSFADE_DURATION_SEC);
      } else if (m === prevMode) {
        g.setValueAtTime(g.value, now);
        g.setValueCurveAtTime(this.curves.fadeOut, now, CROSSFADE_DURATION_SEC);
      } else {
        g.setValueAtTime(0, now);
      }
    }
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public stop(): void {
    this.loadSeq++;
    this.teardownBranches();
    this.playing = false;
    this.activeKey = null;
  }

  public getIsPlaying(): boolean {
    return this.playing;
  }

  public getActiveKey(): string | null {
    return this.activeKey;
  }

  public readBandSnapshot(): ThreeBandSnapshot {
    if (!this.ctx || !this.branches || !this.playing) {
      return {
        low: { activeLevel: 0.06, ghostLevel: 0.06, deltaDb: 0 },
        mid: { activeLevel: 0.06, ghostLevel: 0.06, deltaDb: 0 },
        high: { activeLevel: 0.06, ghostLevel: 0.06, deltaDb: 0 },
        isPlaying: false,
        loopProgress: 0,
      };
    }

    const refBranch = this.branches.anc_off;
    const actBranch = this.branches[this.activeMode];

    refBranch.analyser.getFloatFrequencyData(refBranch.freqBuf);
    if (actBranch !== refBranch) {
      actBranch.analyser.getFloatFrequencyData(actBranch.freqBuf);
    }

    const sr = this.ctx.sampleRate;
    const fftSize = refBranch.analyser.fftSize;
    const refPower = computeThreeBandPowerFromDb(refBranch.freqBuf, sr, fftSize);
    const actPower =
      actBranch === refBranch
        ? refPower
        : computeThreeBandPowerFromDb(actBranch.freqBuf, sr, fftSize);

    const elapsed = Math.max(0, this.ctx.currentTime - this.startTime);
    const loopProgress = (elapsed % this.loopDuration) / this.loopDuration;

    return {
      low: {
        activeLevel: powerToVisualLevel(actPower.low),
        ghostLevel: powerToVisualLevel(refPower.low),
        deltaDb: actBranch === refBranch ? 0 : computeDeltaDb(actPower.low, refPower.low),
      },
      mid: {
        activeLevel: powerToVisualLevel(actPower.mid),
        ghostLevel: powerToVisualLevel(refPower.mid),
        deltaDb: actBranch === refBranch ? 0 : computeDeltaDb(actPower.mid, refPower.mid),
      },
      high: {
        activeLevel: powerToVisualLevel(actPower.high),
        ghostLevel: powerToVisualLevel(refPower.high),
        deltaDb: actBranch === refBranch ? 0 : computeDeltaDb(actPower.high, refPower.high),
      },
      isPlaying: true,
      loopProgress,
    };
  }

  private teardownBranches(): void {
    if (!this.branches) return;
    for (const m of MODES) {
      try {
        this.branches[m].source.stop();
      } catch {
        // Already stopped
      }
      this.branches[m].source.disconnect();
      this.branches[m].analyser.disconnect();
      this.branches[m].gain.disconnect();
    }
    this.branches = null;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
    }
  }
}
