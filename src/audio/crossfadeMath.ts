export const CROSSFADE_DURATION_SEC = 0.02; // 20ms equal-power crossfade
export const CROSSFADE_CURVE_STEPS = 128;

export interface EqualPowerCurves {
  fadeIn: Float32Array;
  fadeOut: Float32Array;
}

/**
 * Generates cos/sin equal-power crossfade gain envelopes.
 * Mathematical invariant: fadeIn[i]^2 + fadeOut[i]^2 === 1.0 for every sample i.
 */
export function buildEqualPowerCurves(steps: number = CROSSFADE_CURVE_STEPS): EqualPowerCurves {
  const count = Math.max(2, steps);
  const fadeIn = new Float32Array(count);
  const fadeOut = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = t * Math.PI * 0.5;
    fadeIn[i] = Math.sin(angle);
    fadeOut[i] = Math.cos(angle);
  }
  // Exact endpoints to prevent floating-point residual leakage
  fadeIn[0] = 0;
  fadeIn[count - 1] = 1;
  fadeOut[0] = 1;
  fadeOut[count - 1] = 0;

  return { fadeIn, fadeOut };
}

export interface BandEnergyHz {
  low: number;  // 20–250 Hz linear power
  mid: number;  // 250–2000 Hz linear power
  high: number; // 2000–18000 Hz linear power
}

/**
 * Aggregates Web Audio getFloatFrequencyData (dBFS per bin) into 3 standard HATS bands.
 */
export function computeThreeBandPowerFromDb(
  freqDb: Float32Array,
  sampleRate: number,
  fftSize: number
): BandEnergyHz {
  const binHz = sampleRate / fftSize;
  const sumBand = (minHz: number, maxHz: number): number => {
    const startBin = Math.max(1, Math.floor(minHz / binHz));
    const endBin = Math.min(freqDb.length - 1, Math.ceil(maxHz / binHz));
    let power = 0;
    let count = 0;
    for (let b = startBin; b <= endBin; b++) {
      const db = Number.isFinite(freqDb[b]) ? Math.max(-120, freqDb[b]) : -120;
      power += Math.pow(10, db / 10);
      count++;
    }
    return count > 0 ? power / count : 1e-12;
  };

  return {
    low: sumBand(20, 250),
    mid: sumBand(250, 2000),
    high: sumBand(2000, 18000),
  };
}

/** Convert power ratio to clamped visual bar level (0.04..1.0) on a -72..-12 dBFS window */
export function powerToVisualLevel(power: number): number {
  const db = 10 * Math.log10(Math.max(power, 1e-12));
  const norm = (db - -78) / (-18 - -78);
  return Math.max(0.05, Math.min(1, norm));
}

export function computeDeltaDb(activePower: number, ghostPower: number): number {
  const ratio = Math.max(activePower, 1e-12) / Math.max(ghostPower, 1e-12);
  const db = 10 * Math.log10(ratio);
  return Math.max(-42, Math.min(24, db));
}
