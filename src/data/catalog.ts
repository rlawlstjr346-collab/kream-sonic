import rawCurves from './hats-curves.json';
import type { SceneId, SceneProfile, SkuId, SkuProfile, StyleReviewCard } from '../types/sonic';

const IMAGE_CREDITS: Record<SkuId, string> = {
  '348143': 'Wikimedia Commons · Arne Müseler (CC BY-SA 3.0 de)',
  '539228': 'Wikimedia Commons · digitalpush.net (CC BY 4.0)',
  '699225': 'Wikimedia Commons · Florian Fuchs (CC BY-SA 3.0)',
  '508272': 'Wikimedia Commons · Álvaro Bernal (CC0 1.0)',
};

export const SCENES: SceneProfile[] = rawCurves.scenes.map((s) => ({
  ...s,
  id: s.id as SceneId,
}));

export const SKUS: SkuProfile[] = rawCurves.skus.map((sku) => {
  const id = sku.id as SkuId;
  return {
    id,
    brand: sku.brand,
    shortName: sku.shortName,
    chipBadge: sku.chipBadge,
    koName: sku.koName,
    enName: sku.enName,
    modelNumber: sku.modelNumber,
    releaseDate: sku.releaseDate,
    releasePrice: sku.releasePrice,
    color: sku.color,
    tradeType: sku.tradeType as SkuProfile['tradeType'],
    tradeTypeLabel: sku.tradeTypeLabel,
    kreamUrl: sku.kreamUrl,
    dataTier: sku.dataTier as SkuProfile['dataTier'],
    dataTierLabel: sku.dataTierLabel,
    dataDisclaimer: sku.dataDisclaimer,
    acousticSummary: sku.acousticSummary,
    attenuationDb: sku.attenuationDb,
    musicSignatureDb: sku.musicSignatureDb,
    imagePath: `/images/products/${id}.webp`,
    imageCredit: IMAGE_CREDITS[id],
  };
});

export const DEFAULT_SKU_ID: SkuId = '348143';
export const DEFAULT_SCENE_ID: SceneId = 'subway';

export function getSkuById(id: string | null | undefined): SkuProfile {
  return SKUS.find((s) => s.id === id) ?? SKUS[0];
}

export function getSceneById(id: string | null | undefined): SceneProfile {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

export function formatKrw(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}

/**
 * Scenario-linked STYLE wear & glasses-seal feedback cards.
 * Connects acoustic auditioning directly to physical fit & eyewear clamp reality.
 */
export const STYLE_REVIEWS: StyleReviewCard[] = [
  {
    id: 'st-348143-subway',
    skuId: '348143',
    sceneId: 'subway',
    handle: '@minj_archive',
    wearContext: '2호선 출퇴근 · 뿔테 안경 착용',
    glassesFit: '안경 착용 · 간섭 적음',
    clampNote: '메쉬 캐노피 분산 · 패드 복원력 우수',
    excerpt: '메모리폼 쿠션이 안경 다리를 부드럽게 감싸 지하철 저역 밀폐가 크게 무너지지 않습니다. 환승할 때 주변음 모드가 가장 자연스럽습니다.',
    tags: ['#지하철출퇴근', '#안경착용핏', '#미드나이트'],
  },
  {
    id: 'st-348143-cafe',
    skuId: '348143',
    sceneId: 'cafe',
    handle: '@seongsu_desk',
    wearContext: '성수 카페 3시간 작업 · 얇은 메탈테',
    glassesFit: '안경 착용 · 장시간 쾌적',
    clampNote: '386g 무게감 · 2시간 이후 정수리 체크 필요',
    excerpt: '카페 주문할 때 헤드폰을 벗지 않고 주변음 모드로 전환해도 내 목소리가 울리지 않아 편합니다. 겨울철 코트 매치감이 좋습니다.',
    tags: ['#카페작업', '#주변음모드', '#데일리코디'],
  },
  {
    id: 'st-348143-cabin',
    skuId: '348143',
    sceneId: 'cabin',
    handle: '@hnd_icn_log',
    wearContext: '인천-도쿄 기내 · 맨얼굴 착용',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '기내 목베개와 알루미늄 하우징 간섭 주의',
    excerpt: '이륙 직후 저주파 엔진음이 묵직하게 빠집니다. 목베개 사용 시 이어컵 하단이 살짝 닿을 수 있어 헤드밴드를 한 칸 늘려 씁니다.',
    tags: ['#기내장거리', '#트래블룩', '#저역차단'],
  },
  {
    id: 'st-348143-music',
    skuId: '348143',
    sceneId: 'music',
    handle: '@studio_k7',
    wearContext: 'USB-C 무손실 유선 겸용 · 실내 청음',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '보컬 대역 평탄 · 고역 자극 적음',
    excerpt: '장시간 작업용으로 틀어두어도 치찰음이 쏘지 않고 중역 보컬이 단정합니다. USB-C 단일 케이블로 정리가 깔끔해졌습니다.',
    tags: ['#데일리음감', '#데스크셋업', '#USB_C'],
  },
  {
    id: 'st-539228-subway',
    skuId: '539228',
    sceneId: 'subway',
    handle: '@line2_daily',
    wearContext: '출근길 급행 · 얇은 티타늄 안경',
    glassesFit: '안경 착용 · 미세 틈 발생',
    clampNote: '경량 폴딩 복귀 · 250g대 장시간 부담 적음',
    excerpt: '두꺼운 뿔테보다는 얇은 메탈테에서 저역 밀폐가 훨씬 안정적입니다. 접이식 구조가 돌아와 출근 백팩 수납이 확실히 편해졌습니다.',
    tags: ['#지하철출퇴근', '#폴딩수납', '#경량착화감'],
  },
  {
    id: 'st-539228-cafe',
    skuId: '539228',
    sceneId: 'cafe',
    handle: '@roastery_mono',
    wearContext: '성수 로스터리 작업 · 맨얼굴',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '중고역 말소리 억제 체감 뚜렷',
    excerpt: '옆 테이블 대화 소리와 에스프레소 스팀 소리가 확 줄어들어 집중하기 좋습니다. 매트 블랙 질감이 미니멀 룩에 자연스럽게 녹습니다.',
    tags: ['#카페작업', '#매트블랙', '#중역차단'],
  },
  {
    id: 'st-539228-cabin',
    skuId: '539228',
    sceneId: 'cabin',
    handle: '@boarding_09',
    wearContext: '장거리 야간 비행 · 6시간 연속 착용',
    glassesFit: '안경 착용 · 장시간 쾌적',
    clampNote: '낮은 측압 · 장거리 피로도 최소화',
    excerpt: '6시간 이상 쓰고 자도 귀 눌림이 덜합니다. 기내 안내방송을 들을 때 오른손을 컵에 대는 퀵 어텐션 제스처가 실용적입니다.',
    tags: ['#기내장거리', '#장거리필수템', '#저측압'],
  },
  {
    id: 'st-539228-music',
    skuId: '539228',
    sceneId: 'music',
    handle: '@bassline_kr',
    wearContext: '힙합·일렉트로닉 데일리 청음',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '저역 펀치감 풍부 · 부드러운 고역',
    excerpt: '비트 중심 트랙에서 저역 타격감이 탄탄하고 고역 피로도가 낮아 산책하며 듣기 좋습니다.',
    tags: ['#데일리음감', '#저역밸런스', '#올블랙코디'],
  },
  {
    id: 'st-699225-subway',
    skuId: '699225',
    sceneId: 'subway',
    handle: '@sandstone_fit',
    wearContext: '지하철 통학 · 뿔테 안경 착용',
    glassesFit: '안경 착용 · 장시간 쾌적',
    clampNote: '부드러운 이어쿠션 · CustomTune 자동 보정',
    excerpt: '전원을 켤 때 CustomTune 보정음이 울린 뒤 저역 진동이 묵직하게 정리됩니다. 샌드스톤 컬러가 밝은 아우터와 잘 어울립니다.',
    tags: ['#지하철출퇴근', '#샌드스톤', '#공식직배송'],
  },
  {
    id: 'st-699225-cafe',
    skuId: '699225',
    sceneId: 'cafe',
    handle: '@quiet_craft',
    wearContext: '브런치 카페 · Aware 모드 활용',
    glassesFit: '안경 착용 · 간섭 적음',
    clampNote: 'ActiveSense 돌발 식기음 완화',
    excerpt: '주변음 모드에서도 갑자기 접시 부딪히는 날카로운 소리를 부드럽게 눌러줘 카페에서 오래 켜두기 부담이 적습니다.',
    tags: ['#카페작업', '#Aware모드', '#착용감추천'],
  },
  {
    id: 'st-699225-cabin',
    skuId: '699225',
    sceneId: 'cabin',
    handle: '@frequent_flyer88',
    wearContext: '미주 노선 11시간 · 안경+목베개',
    glassesFit: '안경 착용 · 장시간 쾌적',
    clampNote: '귀 주변 압박 최소 · 컴팩트 하드케이스',
    excerpt: '장거리 비행에서 가장 중요한 건 결국 착용감입니다. 10시간 넘게 써도 귀 연골 통증이 거의 없고 엔진 저음을 안정적으로 눌러줍니다.',
    tags: ['#기내장거리', '#장거리비행', '#브랜드직배송'],
  },
  {
    id: 'st-699225-music',
    skuId: '699225',
    sceneId: 'music',
    handle: '@vinyl_transit',
    wearContext: '어쿠스틱·인디 팝 출퇴근 감상',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '따뜻한 저역 + 깔끔한 보컬 분리',
    excerpt: '보컬이 묻히지 않으면서도 적당한 저역 온기가 살아 있어 장시간 편하게 듣는 데일리 헤드폰으로 균형이 좋습니다.',
    tags: ['#데일리음감', '#밸런스튜닝', '#샌드스톤'],
  },
  {
    id: 'st-508272-subway',
    skuId: '508272',
    sceneId: 'subway',
    handle: '@nordic_object',
    wearContext: '도심 이동 · 얇은 림리스 안경',
    glassesFit: '안경 착용 · 간섭 적음',
    clampNote: '양가죽 패드 고밀도 밀폐 · 물리 다이얼 제어',
    excerpt: '전원을 켜지 않아도 양가죽 패드 자체의 차음력이 묵직합니다. 이어컵 알루미늄 다이얼로 주변음과 노캔을 연속 조절하는 손맛이 독보적입니다.',
    tags: ['#지하철출퇴근', '#양가죽패드', '#하이엔드오브제'],
  },
  {
    id: 'st-508272-cafe',
    skuId: '508272',
    sceneId: 'cafe',
    handle: '@hannam_atelier',
    wearContext: '한남동 라운지 · TrueTransparency 체험',
    glassesFit: '안경 착용 · 장시간 쾌적',
    clampNote: '강한 이압감 없는 자연 정숙 지향',
    excerpt: '귀가 먹먹해지는 진공감 없이 차분하게 배경만 가라앉혀 줍니다. 테이블 위에 올려두었을 때 알루미늄과 글래스 마감이 오브제처럼 존재감이 큽니다.',
    tags: ['#카페작업', '#인피니트블랙', '#오브제테크'],
  },
  {
    id: 'st-508272-cabin',
    skuId: '508272',
    sceneId: 'cabin',
    handle: '@lounge_passport',
    wearContext: '유럽 노선 · 장시간 정숙 청음',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '모듈형 교체 패드 · 천연 가죽 통기성',
    excerpt: '천연 양가죽 패드라 장시간 비행에서도 열감이 덜 답답하고, 이압감이 적어 기압 변화가 있는 기내에서 편안합니다.',
    tags: ['#기내장거리', '#하이엔드입점', '#모듈형설계'],
  },
  {
    id: 'st-508272-music',
    skuId: '508272',
    sceneId: 'music',
    handle: '@hi_res_seoul',
    wearContext: '40mm 티타늄 드라이버 · 재즈/클래식',
    glassesFit: '맨얼굴 · 밀폐 안정',
    clampNote: '고해상 고역 공기감 + 단단한 저역 제어',
    excerpt: '무선 ANC 헤드폰 중 현악기 마찰음과 심벌 잔향이 가장 명료하게 살아납니다. 고단가 모델인 만큼 구매 전 사전 청감 경험의 가치가 큽니다.',
    tags: ['#데일리음감', '#티타늄드라이버', '#하이파이'],
  },
];

export const EXTERNAL_BENCHMARKS = [
  {
    name: 'Crutchfield SpeakerCompare',
    category: '이커머스 사전 청감 표준',
    metric: '가상 청감 + Reference Listening Kit',
    summary: '오디오 전문 리테일러가 실험실 계측 기반 온라인 A/B 청감기를 PDP에 통합해 반품률을 낮추고 고단가 구매 확신을 높인 대표 사례.',
    url: 'https://www.crutchfield.com/speakercompare/default.aspx',
  },
  {
    name: 'Audio Test Kitchen',
    category: 'B2B 제조사 파트너십',
    metric: '65+ 글로벌 오디오 브랜드 공식 참여',
    summary: '표준 무향실 계측 기반의 블라인드·공정 청감 플랫폼을 구축해 65개 이상 제조사가 자사 제품을 직접 제공하고 브랜드 전용 임베드 플레이어까지 채택.',
    url: 'https://www.audiotestkitchen.com/',
  },
  {
    name: 'RTINGS · SoundGuys HATS Lab',
    category: '표준 귀모형 마이크(HATS) 계측',
    metric: '3대역(Low/Mid/High) + 3환경(기내·오피스·도심)',
    summary: 'Brüel & Kjær / HMS 귀모형 마이크(HATS)로 패시브(ANC OFF)와 액티브(ANC ON) 감쇄를 주파수 대역별로 분리 측정하는 업계 표준 방법론.',
    url: 'https://www.rtings.com/headphones/reviews/apple/airpods-max-wireless',
  },
  {
    name: 'LoudnWireless Sound Samples',
    category: '상대 비교 면책 UX',
    metric: '동일 음량 매칭 · 재생 기기 차이 명시',
    summary: '실물 청취를 대체할 수 없다는 물리적 한계를 정직하게 고지하고, 동일 기준선 대비 상대 변화 비교에 집중해 사용자 신뢰를 확보한 UX 패턴.',
    url: 'https://www.loudnwireless.com/soundsamples',
  },
];
