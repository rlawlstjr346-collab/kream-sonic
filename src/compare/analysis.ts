import { MEASUREMENTS } from './measurements';
import type { MeasuredDevice, ZoneId } from './types';

export const data = MEASUREMENTS;

/** Signed one-decimal number (+3.2 / −1.0 / ±0.0) for tabular cells. */
export const signedNum = (v: number, digits = 1) => `${v > 0.05 ? '+' : v < -0.05 ? '−' : '±'}${Math.abs(v).toFixed(digits)}`;
/** Signed value + unit, joined by a no-break space so "−0.1 dB" never wraps apart. */
export const formatDelta = (v: number, unit = 'dB', digits = 1) => `${signedNum(v, digits)}\u00A0${unit}`;

/**
 * Buyer-language one-line read of a measured curve, built only from its band averages
 * (deviation from the B&K 5128 diffuse-field target, 500 Hz–1 kHz anchored to 0 dB).
 */
export function readingSummary(cur: MeasuredDevice, rival?: MeasuredDevice, rivalShort?: string): string {
  const b = cur.bands;
  const parts: string[] = [];
  if (b.bass >= 5) parts.push(`중저음 ${formatDelta(b.bass)} 부스트로 킥·베이스 타격감이 두드러지고`);
  else if (b.bass >= 2) parts.push(`중저음 ${formatDelta(b.bass)}로 저음이 살짝 두툼하고`);
  else parts.push(`중저음 ${formatDelta(b.bass)}로 저음이 중립에 가깝고`);

  if (b.presence <= -3) parts.push(`현장감 대역 ${formatDelta(b.presence)}로 보컬이 한 발 뒤에 서며`);
  else if (b.presence >= 2) parts.push(`현장감 대역 ${formatDelta(b.presence)}로 보컬이 앞으로 나오며`);

  if (b.sibilance <= -3) parts.push(`치찰음 대역 ${formatDelta(b.sibilance)}로 ㅅ·ㅊ 발음이 덜 쏘는 편`);
  else if (b.sibilance >= 2) parts.push(`치찰음 대역 ${formatDelta(b.sibilance)}로 고음 디테일이 선명한 편`);
  else parts.push(`치찰음 대역 ${formatDelta(b.sibilance)}로 고음 자극은 중립에 가까운 편`);

  let line = parts.join(', ');
  if (rival && rivalShort) {
    const dz = (z: ZoneId) => cur.zones[z] - rival.zones[z];
    const bass = dz('bass');
    const treble = dz('treble');
    const bassWord = Math.abs(bass) < 1 ? '저음 양감은 비슷하고' : bass > 0 ? `저음 양감이 ${formatDelta(bass)} 두텁고` : `저음 양감이 ${formatDelta(bass)} 가볍고`;
    const trebleWord =
      Math.abs(treble) < 1 ? '고음 밸런스도 비슷합니다' : treble > 0 ? `고음은 ${formatDelta(treble)} 밝은 편입니다` : `고음은 ${formatDelta(treble)} 차분한 편입니다`;
    line += ` — ${rivalShort} 대비 ${bassWord} ${trebleWord}.`;
  } else {
    line += '.';
  }
  return line;
}
