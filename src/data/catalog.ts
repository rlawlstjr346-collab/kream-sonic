import type { SkuId, SkuItem } from '../types/sonic';

export const SKUS: SkuItem[] = [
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
      videoId: '97gTzS9VFxo',
      channel: 'iPhonedo',
      title: 'AirPods Max - Hear What It Actually Sounds Like (Headphones Required)',
      watchUrl: 'https://www.youtube.com/watch?v=97gTzS9VFxo',
      chapters: [
        { label: '바이노럴 수음 시작', timeLabel: '0:00', seconds: 0 },
        { label: 'ANC 차음 수음', timeLabel: '5:54', seconds: 354 },
        { label: '공간 음향 테스트', timeLabel: '6:47', seconds: 407 },
        { label: '마이크 수음', timeLabel: '10:39', seconds: 639 },
        { label: '음질 테스트', timeLabel: '12:23', seconds: 743 },
      ],
    },
  },
  {
    id: '539228',
    brand: 'Sony',
    shortName: 'WH-1000XM6',
    koName: '소니 WH-1000XM6 블랙 (국내 정식 발매 제품)',
    enName: 'Sony WH-1000XM6 Black (Korean Ver.)',
    modelNumber: 'WH-1000XM6/BM',
    releaseDate: '25/06/18',
    releasePrice: 619000,
    color: 'Black',
    kreamUrl: 'https://kream.co.kr/products/539228',
    imagePath: '/images/products/539228.webp',
    video: {
      videoId: 'O8ozYT_F-OY',
      channel: 'iPhonedo',
      title: 'Hear what Sony WH-1000XM6 Sounds Like | Compared to XM5 and AirPods Pro',
      watchUrl: 'https://www.youtube.com/watch?v=O8ozYT_F-OY',
      chapters: [
        { label: '바이노럴 수음 테스트', timeLabel: '1:48', seconds: 108 },
        { label: '폴딩 · 착용 구조', timeLabel: '8:12', seconds: 492 },
        { label: '청감 요약', timeLabel: '12:47', seconds: 767 },
      ],
    },
  },
  {
    id: '699225',
    brand: 'BOSE',
    shortName: 'Bose QC Ultra',
    koName: '보스 QC 울트라 헤드폰 샌드스톤',
    enName: 'BOSE QuietComfort Ultra Headphones Sandstone',
    modelNumber: '880066-0300',
    releaseDate: '브랜드 직배송',
    releasePrice: 499000,
    color: 'Sandstone',
    kreamUrl: 'https://kream.co.kr/products/699225',
    imagePath: '/images/products/699225.webp',
    video: {
      videoId: 'TE2SkrKI-Ck',
      channel: 'Aaron X Loud and Wireless',
      title: 'Bose QC Ultra Headphones Review vs Sony WH-1000XM5 vs WH-1000XM4',
      watchUrl: 'https://www.youtube.com/watch?v=TE2SkrKI-Ck',
      chapters: [
        { label: 'ANC 차음 수음', timeLabel: '4:50', seconds: 290 },
        { label: '주변음 수음', timeLabel: '7:40', seconds: 460 },
        { label: '음질 테스트', timeLabel: '8:16', seconds: 496 },
        { label: '마이크 수음', timeLabel: '3:14', seconds: 194 },
      ],
    },
  },
  {
    id: '508272',
    brand: 'Bang & Olufsen',
    shortName: 'Beoplay H100',
    koName: '뱅 앤 올룹슨 베오플레이 H100 인피니트 블랙 (국내 정식 발매 제품)',
    enName: 'Bang & Olufsen Beoplay H100 Infinite Black (Korean Ver.)',
    modelNumber: '1200060',
    releaseDate: '24/09',
    releasePrice: 2190000,
    color: 'Infinite Black',
    kreamUrl: 'https://kream.co.kr/products/508272',
    imagePath: '/images/products/508272.webp',
    video: {
      videoId: 'BlLJRROJHEU',
      channel: 'RecordingNOW',
      title: 'I Tested the Most Expensive Wireless Headphone (Beoplay H100)',
      watchUrl: 'https://www.youtube.com/watch?v=BlLJRROJHEU',
      chapters: [
        { label: 'ANC 차음 테스트', timeLabel: '5:25', seconds: 325 },
        { label: '음질 테스트', timeLabel: '6:04', seconds: 364 },
        { label: '착용감 · 마감', timeLabel: '1:23', seconds: 83 },
      ],
    },
  },
];

export const DEFAULT_SKU_ID: SkuId = '348143';

export function getSkuById(id: string | null | undefined): SkuItem {
  return SKUS.find((s) => s.id === id) ?? SKUS[0];
}

export function formatKrw(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

export function buildYoutubeEmbedUrl(videoId: string, startSeconds?: number, autoplay = false): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
  });
  if (typeof startSeconds === 'number' && startSeconds > 0) {
    params.set('start', String(startSeconds));
  }
  if (autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}
