import type { AudioCategory, SkuId, SkuItem } from '../types/sonic';

export interface CategoryMeta {
  id: AudioCategory;
  label: string;
  ctaLabel: string;
  defaultSkuId: SkuId;
}

export const AUDIO_CATEGORIES: CategoryMeta[] = [
  { id: 'headphone', label: '헤드폰', ctaLabel: '헤드폰 체감 보기', defaultSkuId: '62649' },
  { id: 'earphone', label: '이어폰', ctaLabel: '이어폰 체감 보기', defaultSkuId: '178459' },
  { id: 'speaker', label: '오디오', ctaLabel: '오디오 셋업 체감 보기', defaultSkuId: '109976' },
];

export const SKUS: SkuItem[] = [
  {
    id: '62649',
    category: 'headphone',
    categoryLabel: '헤드폰',
    brand: 'Sony',
    shortName: 'WH-1000XM5',
    koName: '소니 WH-1000XM5 블랙 (국내 정식 발매 제품)',
    enName: 'Sony WH-1000XM5 Black (Korean Ver.)',
    modelNumber: 'WH-1000XM5/BM',
    releaseDate: '22/06/13',
    releasePrice: 479000,
    color: 'Black',
    kreamUrl: 'https://kream.co.kr/products/62649',
    imagePath: '/images/products/62649.webp',
    video: {
      videoId: 'JBFsca3MwLo',
      channel: '번거로운 임지 IMJI',
      title: '직접 녹음한 대중교통 노이즈 캔슬링 비교 — 소니 WH-1000XM5 vs WH-1000XM4 리얼 노캔 체험',
      watchUrl: 'https://www.youtube.com/watch?v=JBFsca3MwLo',
      defaultStart: 190,
      chapters: [
        { label: '지하철 출입문 · 원음→ANC', timeLabel: '3:10', seconds: 190 },
        { label: '지하철 객차 내부 · 원음→ANC', timeLabel: '4:07', seconds: 247 },
        { label: '지하철 승강장 · 원음→ANC', timeLabel: '2:47', seconds: 167 },
      ],
    },
  },
  {
    id: '348143',
    category: 'headphone',
    categoryLabel: '헤드폰',
    brand: 'Apple',
    shortName: 'AirPods Max',
    koName: '애플 에어팟 맥스 USB C 미드나이트 (국내 정식 발매 제품)',
    enName: 'Apple AirPods Max USB C Midnight (Korean Ver.)',
    modelNumber: 'MWW43KH/A',
    releaseDate: '24/09/20',
    releasePrice: 769000,
    color: 'Midnight',
    kreamUrl: 'https://kream.co.kr/products/348143',
    imagePath: '/images/products/348143.webp',
    video: {
      videoId: '-zE1CsM-XLE',
      channel: 'The Verge',
      title: 'Hear how the best ANC headphones handle real world and lab tests',
      watchUrl: 'https://www.youtube.com/watch?v=-zE1CsM-XLE',
      defaultStart: 259,
      chapters: [
        { label: '뉴욕 지하철 승강장 · OFF→ON', timeLabel: '4:19', seconds: 259 },
        { label: '타임스퀘어 소음 · ANC ON', timeLabel: '5:06', seconds: 306 },
        { label: '맨해튼 도심 공원 · ANC ON', timeLabel: '4:00', seconds: 240 },
      ],
    },
  },
  {
    id: '178459',
    category: 'earphone',
    categoryLabel: '이어폰',
    brand: 'Sony',
    shortName: 'WF-1000XM5',
    koName: '소니 WF-1000XM5 플래티넘 실버 (국내 정식 발매 제품)',
    enName: 'Sony WF-1000XM5 Platinum Silver (Korean Ver.)',
    modelNumber: 'WF-1000XM5/S',
    releaseDate: '23/08/07',
    releasePrice: 359000,
    color: 'Platinum Silver',
    kreamUrl: 'https://kream.co.kr/products/178459',
    imagePath: '/images/products/178459.webp',
    video: {
      videoId: 'GDoC4uQfTQo',
      channel: '아레지나 테크리뷰',
      title: '소니 WF-1000XM5 측정리뷰 및 바이노럴 소리체험',
      watchUrl: 'https://www.youtube.com/watch?v=GDoC4uQfTQo',
      defaultStart: 163,
      chapters: [
        { label: '환경음 ANC 수음', timeLabel: '2:43', seconds: 163 },
        { label: '주변소리 수음', timeLabel: '5:30', seconds: 330 },
        { label: '원음 재생 비교 수음', timeLabel: '15:09', seconds: 909 },
      ],
    },
  },
  {
    id: '190148',
    category: 'earphone',
    categoryLabel: '이어폰',
    brand: 'Apple',
    shortName: 'AirPods Pro 2',
    koName: '애플 에어팟 프로 2세대 맥세이프 호환 USB C (국내 정식 발매 제품)',
    enName: 'Apple AirPods Pro 2nd Gen with MagSafe Charging Case USB C (Korean Ver.)',
    modelNumber: 'MTJV3KH/A',
    releaseDate: '23/10/20',
    releasePrice: 349000,
    color: 'White',
    kreamUrl: 'https://kream.co.kr/products/190148',
    imagePath: '/images/products/190148.webp',
    video: {
      videoId: 'N7GU6RcS8cE',
      channel: '아레지나 테크리뷰',
      title: 'AirPods Pro 2 실수음 ANC 및 음질 비교 측정 리뷰',
      watchUrl: 'https://www.youtube.com/watch?v=N7GU6RcS8cE',
      defaultStart: 203,
      chapters: [
        { label: '환경음 ANC 수음', timeLabel: '3:23', seconds: 203 },
        { label: '주변음 허용 수음', timeLabel: '5:17', seconds: 317 },
        { label: '음질 실수음', timeLabel: '8:35', seconds: 515 },
      ],
    },
  },
  {
    id: '109976',
    category: 'speaker',
    categoryLabel: '오디오',
    brand: 'Marshall',
    shortName: 'Stanmore III',
    koName: '마샬 스탠모어 3 블루투스 블랙 (국내 정식 발매 제품)',
    enName: 'Marshall Stanmore III Bluetooth Black (Korean Ver.)',
    modelNumber: '1006010',
    releaseDate: '23/02/06',
    releasePrice: 640000,
    color: 'Black',
    kreamUrl: 'https://kream.co.kr/products/109976',
    imagePath: '/images/products/109976.webp',
    video: {
      videoId: 'xn6UVcgXx18',
      channel: 'DSAUDIOreview',
      title: 'Marshall Stanmore vs Acton — SE8 Stereo Pair + Zoom H6 반무향 룸 실수음 데모',
      watchUrl: 'https://www.youtube.com/watch?v=xn6UVcgXx18',
      defaultStart: 17,
      chapters: [
        { label: '저음 공간 울림', timeLabel: '0:17', seconds: 17 },
        { label: '어쿠스틱 타악·공간감', timeLabel: '1:18', seconds: 78 },
        { label: '보컬·중역 밸런스', timeLabel: '5:34', seconds: 334 },
      ],
    },
  },
];

export const DEFAULT_SKU_ID: SkuId = '62649';

export function getSkuById(id: string | null | undefined): SkuItem {
  return SKUS.find((s) => s.id === id) ?? SKUS[0];
}

export function formatKrw(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function buildYoutubeEmbedUrl(videoId: string, startSeconds?: number, autoplay = false): string {
  const params = new URLSearchParams();
  if (typeof startSeconds === 'number' && startSeconds > 0) {
    params.set('start', String(startSeconds));
  }
  if (autoplay) {
    params.set('autoplay', '1');
  }
  params.set('rel', '0');
  params.set('modestbranding', '1');
  // Lets the freq deck send a pauseVideo postMessage so the two audio sources never overlap.
  params.set('enablejsapi', '1');
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}
