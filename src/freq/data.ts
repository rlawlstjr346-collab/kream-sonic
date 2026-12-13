import type { SkuId } from '../types/sonic';
import { formatDb } from './curve';
import { MEASUREMENTS } from './measurements';
import type { BandId, DeckId, FreqBand } from './types';

export const data = MEASUREMENTS;
export const bands = data.bands;
export const receivers = data.receivers;

export const LOOPS = [
  { id: 'band', label: '밴드 실녹음', file: '/freq/audio/band.wav' },
  { id: 'pink', label: '핑크 노이즈', file: '/freq/audio/pink.wav' },
] as const;
export type LoopId = (typeof LOOPS)[number]['id'];

/** Which deck and which tile a KREAM SKU opens on. Speaker SKUs get the spec mode instead. */
export const SKU_FOCUS: Partial<Record<SkuId, { deck: DeckId; deviceId: string }>> = {
  '62649': { deck: 'headphone', deviceId: 'wh1000xm5' },
  '348143': { deck: 'headphone', deviceId: 'airpodsmax' },
  '178459': { deck: 'earphone', deviceId: 'wf1000xm5' },
  '190148': { deck: 'earphone', deviceId: 'airpodspro2' },
};

export const focusIndex = (deck: DeckId, deviceId: string) =>
  Math.max(0, data.decks[deck].devices.findIndex((d) => d.id === deviceId));

export const BAND_NOTES: Record<BandId, string> = {
  sub: '킥 드럼의 압력, 영화 효과음의 진동처럼 귀보다 몸으로 먼저 느끼는 대역입니다.',
  bass: '베이스 라인과 킥의 펀치가 놓이는 곳. 음악의 무게중심이 여기서 정해집니다.',
  mid: '보컬과 악기의 몸통. 음색이 자연스럽게 들리는지 판가름 나는 대역입니다.',
  presence: '귀가 가장 민감한 구간. 보컬의 또렷함과 앞뒤 거리감을 만듭니다.',
  sibilance: 'ㅅ·ㅊ 발음과 심벌의 날. 많으면 쏘고, 적으면 답답하게 들립니다.',
  air: '잔향과 공간의 개방감. 녹음된 공간의 숨결이 담기는 대역입니다.',
};

export const bandOf = (f: number): FreqBand => bands.find((b) => f >= b.lo && f < b.hi) ?? bands[bands.length - 1];

/** Official Marshall Stanmore III specification (marshall.com product page). */
export const STANMORE_SPEC = {
  name: 'Marshall Stanmore III',
  rangeHz: [45, 20000] as const,
  rows: [
    ['형태', '베이스 리플렉스 · 블루투스 북쉘프형'],
    ['무게', '4.25 kg'],
    ['드라이버', '우퍼 1 + 바깥쪽으로 기운 트위터 2'],
    ['앰프', 'Class D 50 W (우퍼) + 15 W × 2 (트위터)'],
    ['재생 대역', '45 Hz – 20 kHz'],
    ['최대 음압', '97 dB SPL @ 1 m'],
    ['크기', '350 × 203 × 188 mm'],
  ] as const,
  sourceUrl: 'https://www.marshall.com/us/en/product/stanmore-iii?pid=1006015',
};

/**
 * One-line tonal summary derived only from the measured band averages:
 * the two largest deviations from the studio-neutral 0 dB line (|Δ| ≥ 1.5 dB).
 */
export function toneSummary(bandAvg: Record<BandId, number>): string {
  const top = bands
    .map((b) => ({ label: b.label, v: bandAvg[b.id] }))
    .filter((x) => Math.abs(x.v) >= 1.5)
    .sort((a, b) => Math.abs(b.v) - Math.abs(a.v))
    .slice(0, 2);
  if (top.length === 0) return '6개 대역 모두 ±1.5 dB 이내 · 스튜디오 중립에 가까운 응답';
  return top.map((x) => `${x.label} ${formatDb(x.v)} ${x.v > 0 ? '강조' : '억제'}`).join(' · ');
}

/** Monotone emphasis grade for a band-average cell: ≥ +3 dB strong, negative muted, otherwise base. */
export const dbTone = (v: number): 'strong' | 'neg' | 'base' => (v >= 3 ? 'strong' : v <= -0.05 ? 'neg' : 'base');
