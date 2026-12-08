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
      videoId: 'pzt17oKLGFM',
      channel: 'Aaron X Loud and Wireless',
      title: 'AirPods Max 2 Review vs Max 1 vs AirPods Pro 3 - Hear the difference!',
      watchUrl: 'https://www.youtube.com/watch?v=pzt17oKLGFM',
      defaultStart: 511,
      chapters: [
        { label: '기내 · 대화 소음 ANC', timeLabel: '8:31', seconds: 511 },
        { label: '주변음 허용 비교', timeLabel: '9:46', seconds: 586 },
        { label: '바이노럴 음질 수음', timeLabel: '2:24', seconds: 144 },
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
      videoId: 'VWzsr2t7dHY',
      channel: 'Aaron X Loud and Wireless',
      title: 'Sony WH-1000XM6 Review vs XM5, B&W Px7 S3, QC Ultra, AirPods Max',
      watchUrl: 'https://www.youtube.com/watch?v=VWzsr2t7dHY',
      defaultStart: 439,
      chapters: [
        { label: '실환경 소음 ANC 수음', timeLabel: '7:19', seconds: 439 },
        { label: '주변음 허용 · 오토 앰비언트', timeLabel: '9:08', seconds: 548 },
        { label: '바이노럴 음질 성향', timeLabel: '10:01', seconds: 601 },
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
      videoId: 'ZoeERvQeG78',
      channel: 'GYMCADDY',
      title: 'Bose QC Ultra Headphones Review & Compared To Bose QC45 & Bose NC 700',
      watchUrl: 'https://www.youtube.com/watch?v=ZoeERvQeG78',
      defaultStart: 907,
      chapters: [
        { label: '도로 · 기내 · 카페 ANC', timeLabel: '15:07', seconds: 907 },
        { label: '주변음 · 돌발음 억제', timeLabel: '18:03', seconds: 1083 },
        { label: '사운드 · 음질 분석', timeLabel: '10:00', seconds: 600 },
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
      videoId: '10hfzYtkatY',
      channel: 'RonOnTech',
      title: 'Bang & Olufsen Beoplay H100 Headphones | Outdoor ANC & Sound Test',
      watchUrl: 'https://www.youtube.com/watch?v=10hfzYtkatY',
      defaultStart: 1901,
      chapters: [
        { label: '야외 도로 소음 · 주변음', timeLabel: '31:41', seconds: 1901 },
        { label: '차량 소음 ANC 전환', timeLabel: '32:21', seconds: 1941 },
        { label: '음질 · 사운드 테스트', timeLabel: '35:08', seconds: 2108 },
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
