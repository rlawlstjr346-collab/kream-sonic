import { MEASUREMENTS } from './measurements';
import type { MeasuredDevice, ZoneId } from './types';

export const data = MEASUREMENTS;

/** Signed one-decimal number (+3.2 / −1.0 / ±0.0) for tabular cells. */
export const signedNum = (v: number, digits = 1) => `${v > 0.05 ? '+' : v < -0.05 ? '−' : '±'}${Math.abs(v).toFixed(digits)}`;
/** Signed value + unit, joined by a no-break space so "−0.1 dB" never wraps apart. */
export const formatDelta = (v: number, unit = 'dB', digits = 1) => `${signedNum(v, digits)}\u00A0${unit}`;

/**
 * Everyday one-line read of a measured curve, built only from its band averages (deviation from
 * the B&K 5128 diffuse-field target, 500 Hz–1 kHz anchored to 0 dB). The vs-rival clause maps the
 * measured bass / treble gap to the kind of music it favours.
 */
export function readingSummary(cur: MeasuredDevice, rival?: MeasuredDevice, rivalShort?: string): string {
  const b = cur.bands;
  const parts: string[] = [];
  if (b.bass >= 5) parts.push(`비트 타격감 ${formatDelta(b.bass)}로 베이스·드럼이 묵직하게 들리고`);
  else if (b.bass >= 2) parts.push(`비트 타격감 ${formatDelta(b.bass)}로 저음이 살짝 풍성하고`);
  else parts.push(`비트 타격감 ${formatDelta(b.bass)}로 저음이 원음에 가깝고`);

  if (b.presence <= -3) parts.push(`목소리 선명도 ${formatDelta(b.presence)}로 보컬이 한 발 뒤에서 부드럽게 들리며`);
  else if (b.presence >= 2) parts.push(`목소리 선명도 ${formatDelta(b.presence)}로 보컬이 또렷하게 앞으로 나오며`);

  if (b.sibilance <= -3) parts.push(`자극감 ${formatDelta(b.sibilance)}로 ㅅ·ㅊ 발음이 덜 따가운 편입니다.`);
  else if (b.sibilance >= 2) parts.push(`자극감 ${formatDelta(b.sibilance)}로 심벌즈·고음 디테일이 선명한 편입니다.`);
  else parts.push(`자극감 ${formatDelta(b.sibilance)}로 고음 자극은 원음에 가까운 편입니다.`);

  let line = parts.join(', ');
  if (rival && rivalShort) {
    const dz = (z: ZoneId) => cur.zones[z] - rival.zones[z];
    const bass = dz('bass');
    const treble = dz('treble');
    const bassWord =
      Math.abs(bass) < 1
        ? '저음 양은 비슷하고'
        : bass > 0
          ? `저음이 ${formatDelta(bass)} 더 풍성해 힙합·EDM·록처럼 베이스가 중심인 곡에 유리하고`
          : `저음이 ${formatDelta(bass)} 덜해 어쿠스틱·재즈·클래식처럼 담백한 곡에 유리하고`;
    const trebleWord =
      Math.abs(treble) < 1
        ? '고음 밝기도 비슷합니다'
        : treble > 0
          ? `고음이 ${formatDelta(treble)} 밝아 심벌즈·현악 디테일이 잘 들립니다`
          : `고음이 ${formatDelta(treble)} 차분해 오래 들어도 귀가 덜 피로한 편입니다`;
    line += ` ${rivalShort} 대비 ${bassWord}, ${trebleWord}.`;
  }
  return line;
}
