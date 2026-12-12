import { MEASUREMENTS } from './measurements';

/** Timeline math shared by the audio engine and the playhead. One tile = one seamless loop pass. */
export const TILE_SEC = MEASUREMENTS.loopSec;
export const TILE_COUNT = 6;
export const TOTAL_SEC = TILE_SEC * TILE_COUNT;
export const XFADE_SEC = 0.045;

export const mod = (a: number, n: number) => {
  const r = a % n;
  return r < 0 ? r + n : r;
};

export const tileAt = (pos: number) => Math.floor(mod(pos, TOTAL_SEC) / TILE_SEC + 1e-9) % TILE_COUNT;

/** Jump to tile k while keeping the musical phase inside the loop. */
export const jumpPosition = (k: number, loopPhase: number) =>
  mod(k, TILE_COUNT) * TILE_SEC + mod(loopPhase, TILE_SEC);

/** Equal-power crossfade gains for progress t in [0, 1]. */
export const equalPower = (t: number): [out: number, inn: number] => {
  const c = Math.min(1, Math.max(0, t));
  return [Math.cos((c * Math.PI) / 2), Math.sin((c * Math.PI) / 2)];
};

/** Automation curve from `from` to `to` with an equal-power shape. */
export function fadeCurve(from: number, to: number, n = 64): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out[i] = to > from ? from + (to - from) * Math.sin((t * Math.PI) / 2) : to + (from - to) * Math.cos((t * Math.PI) / 2);
  }
  return out;
}
