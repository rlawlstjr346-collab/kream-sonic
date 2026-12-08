import type { SkuId, SkuItem } from '../types/sonic';

export const SKUS: SkuItem[] = [
  {
    id: '62649',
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
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}
