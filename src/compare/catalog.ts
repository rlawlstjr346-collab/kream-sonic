import { data } from './analysis';
import { SPECS } from './specs';
import type { PersonalAudioSpec, ProductGroup, ProductSpec } from './types';

/** Which picker list a product belongs to (headphone / earphone from the measured rig, or speaker). */
export const groupOf = (id: string): ProductGroup => (SPECS[id].kind === 'speaker' ? 'speaker' : data.devices[id].category);

/**
 * Headline rivals pinned at the top of the picker, in display order. Editorial pick of the
 * best-known flagship models per category: no public Korean market-share statistic was
 * found, so the UI never shows a share percentage or calls this a share ranking.
 */
export const TOP_POOL: Record<ProductGroup, string[]> = {
  headphone: ['wh1000xm5', 'airpodsmax', 'qcultrahp', 'momentum4'],
  earphone: ['airpodspro2', 'buds3pro', 'wf1000xm5', 'qcultraeb'],
  speaker: ['acton3', 'soundlinkmax', 'charge5', 'woburn3'],
};

/** The pinned three for the product on the page — the page's own product is never offered. */
export const topThree = (curId: string): string[] => TOP_POOL[groupOf(curId)].filter((id) => id !== curId).slice(0, 3);

/** Korean display names (KREAM listing style). */
export const KO_NAME: Record<string, string> = {
  wh1000xm5: '소니 WH-1000XM5',
  airpodsmax: '애플 에어팟 맥스',
  qcultrahp: '보스 QC 울트라 헤드폰',
  wh1000xm4: '소니 WH-1000XM4',
  ultwear: '소니 ULT WEAR',
  ch720n: '소니 WH-CH720N',
  boseqc: '보스 QC 헤드폰',
  momentum4: '젠하이저 모멘텀 4 와이어리스',
  accentum: '젠하이저 엑센텀 와이어리스',
  px7s2: 'B&W Px7 S2',
  px8: 'B&W Px8',
  studiopro: '비츠 스튜디오 프로',
  solo4: '비츠 솔로 4',
  live770nc: 'JBL 라이브 770NC',
  wf1000xm5: '소니 WF-1000XM5',
  airpodspro2: '애플 에어팟 프로 2',
  qcultraeb: '보스 QC 울트라 이어버드',
  buds2pro: '삼성 갤럭시 버즈2 프로',
  buds3pro: '삼성 갤럭시 버즈3 프로',
  stanmore3: '마샬 스탠모어 3',
  acton3: '마샬 액톤 3',
  woburn3: '마샬 워번 3',
  soundlinkmax: '보스 사운드링크 맥스',
  charge5: 'JBL 차지 5',
};

const BRAND_KO: Record<string, string> = {
  Sony: '소니',
  Apple: '애플',
  Bose: '보스',
  Sennheiser: '젠하이저',
  'Bowers & Wilkins': '비앤더블유 바워스앤윌킨스 bw b&w',
  Beats: '비츠',
  JBL: '제이비엘',
  Samsung: '삼성 갤럭시',
  Marshall: '마샬',
};

/** Extra spellings people type (Korean transliterations, nicknames). */
const ALIASES: Record<string, string> = {
  wh1000xm5: '엑스엠5',
  wh1000xm4: '엑스엠4',
  ultwear: '울트웨어 whult900n',
  accentum: '아센텀',
  px7s2: '피엑스7',
  px8: '피엑스8',
  boseqc: '콰이어트컴포트',
  qcultrahp: '콰이어트컴포트',
  qcultraeb: '콰이어트컴포트',
};

const norm = (s: string) => s.toLowerCase().replace(/[\s\-_·.()&]/g, '');

const haystack = (s: ProductSpec) => norm([s.name, s.short, s.brand, BRAND_KO[s.brand] ?? '', KO_NAME[s.id] ?? '', s.kreamKeyword, ALIASES[s.id] ?? ''].join(' '));

/** Every product of the same group except the one on the page, pinned TOP 3 first. */
export function catalogFor(curId: string): string[] {
  const group = groupOf(curId);
  const top = topThree(curId);
  const rest = Object.keys(SPECS).filter((id) => id !== curId && !top.includes(id) && groupOf(id) === group);
  return [...top, ...rest];
}

/** Brand filter chips: only brands that actually have a product in this list. */
export const brandsFor = (curId: string): string[] => [...new Set(catalogFor(curId).map((id) => SPECS[id].brand))];

/** Live filter by model / brand in Korean or English, spaces and hyphens ignored ("ch720", "모멘텀", "px8"). */
export function searchCatalog(curId: string, query: string, brand: string | null = null): string[] {
  const q = norm(query);
  return catalogFor(curId).filter((id) => {
    const s = SPECS[id];
    if (brand && s.brand !== brand) return false;
    return !q || haystack(s).includes(q);
  });
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** Play time with its official condition: ANC-on first, then a condition-less rating, then ANC-off. */
export function batteryHeadline(s: PersonalAudioSpec): { h: number; cond: string } | null {
  if (s.batteryAncH !== null) return { h: s.batteryAncH, cond: '노캔 켜고' };
  if (s.batteryRatedH !== undefined) return { h: s.batteryRatedH, cond: '공식 표기' };
  if (s.batteryOffH !== null) return { h: s.batteryOffH, cond: '노캔 없이' };
  return null;
}

/** One-line picker summary built only from official numbers. */
export function featureLine(id: string): string {
  const s = SPECS[id];
  if (s.kind === 'speaker') {
    return [`${fmt(s.weightKg)} kg`, s.batteryH ? `배터리 ${s.batteryH}시간` : '상시 전원형', s.water === '방수 미지원' ? null : s.water].filter(Boolean).join(' · ');
  }
  const b = batteryHeadline(s);
  return [s.weightG === null ? null : `${fmt(s.weightG)} g`, b ? `${b.cond} ${b.h}시간` : null, s.form.includes('인이어') ? s.water : s.form.replace(' 무선 헤드폰', '')]
    .filter(Boolean)
    .join(' · ');
}
