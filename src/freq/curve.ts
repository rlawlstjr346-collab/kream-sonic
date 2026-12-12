/** Graph geometry, spline path and morph easing for the ±10 dB response plot (ported from kream-freq). */
export const GRAPH = { w: 960, h: 300, top: 20, dbPerUnit: 13, range: 10 } as const;
export const CLAMP_DB = 11.5;

export const yOfDb = (db: number) =>
  GRAPH.top + (GRAPH.range - Math.max(-CLAMP_DB, Math.min(CLAMP_DB, db))) * GRAPH.dbPerUnit;
export const ZERO_Y = yOfDb(0);

export const xOfIndex = (i: number, n: number) => (i / (n - 1)) * GRAPH.w;

const F_MIN = 20;
const F_MAX = 20000;
export const freqOfX = (x: number) => F_MIN * Math.pow(F_MAX / F_MIN, Math.max(0, Math.min(1, x / GRAPH.w)));
export const xOfFreq = (f: number) => (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * GRAPH.w;

/** Linear interpolation of a dB series (sampled log-uniformly 20 Hz–20 kHz) at frequency f. */
export function dbAtFreq(db: readonly number[], f: number): number {
  const t = (Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN)) * (db.length - 1);
  const i = Math.max(0, Math.min(db.length - 2, Math.floor(t)));
  const r = Math.max(0, Math.min(1, t - i));
  return db[i] * (1 - r) + db[i + 1] * r;
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Catmull-Rom → cubic Bézier through the points (x, yOfDb(db)). */
export function splinePath(db: readonly number[]): string {
  const n = db.length;
  const p = db.map((v, i) => [xOfIndex(i, n), yOfDb(v)] as const);
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(n - 1, i + 2)];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** Closed area between the spline and the 0 dB line. */
export const areaPath = (db: readonly number[]) => `${splinePath(db)}L${GRAPH.w} ${ZERO_Y}L0 ${ZERO_Y}Z`;

export const lerpSeries = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

/** CSS-equivalent cubic-bezier(x1, y1, x2, y2) easing. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const dx = (t: number) => 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = bx(t) - x;
      const s = dx(t);
      if (Math.abs(e) < 1e-6 || s === 0) break;
      t -= e / s;
    }
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30 && Math.abs(bx(t) - x) > 1e-6; i++) {
      if (bx(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return by(t);
  };
}

export const MORPH_MS = 167;
export const morphEase = cubicBezier(0.28, 0.75, 0.52, 1.0);

export function formatHz(f: number): string {
  if (f >= 1000) return `${(f / 1000).toFixed(f >= 10000 ? 1 : 2).replace(/\.?0+$/, '')} kHz`;
  return `${Math.round(f)} Hz`;
}

export const formatDb = (v: number) => `${v > 0.05 ? '+' : v < -0.05 ? '−' : '±'}${Math.abs(v).toFixed(1)} dB`;
