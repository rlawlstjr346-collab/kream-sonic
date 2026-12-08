export type AcousticMode = 'anc_off' | 'anc_on' | 'transparency';

export type SceneId = 'subway' | 'cafe' | 'cabin' | 'music';

export type SkuId = '348143' | '539228' | '699225' | '508272';

export type DataTier = 'RTINGS_HATS_MEASURED' | 'SHOWROOM_PREVIEW_REFERENCE';

export type TradeType = 'C2C_VERIFIED' | 'BRAND_DIRECT';

export interface BandAttenuation {
  low: number;
  mid: number;
  high: number;
  overall: number;
}

export interface SkuProfile {
  id: SkuId;
  brand: string;
  shortName: string;
  chipBadge: string | null;
  koName: string;
  enName: string;
  modelNumber: string;
  releaseDate: string;
  releasePrice: number;
  color: string;
  tradeType: TradeType;
  tradeTypeLabel: string;
  kreamUrl: string;
  dataTier: DataTier;
  dataTierLabel: string;
  dataDisclaimer: string;
  acousticSummary: Record<AcousticMode, string>;
  attenuationDb: Record<AcousticMode, BandAttenuation>;
  musicSignatureDb: { low: number; mid: number; high: number };
  imagePath: string;
  imageCredit: string;
}

export interface SceneProfile {
  id: SceneId;
  label: string;
  enLabel: string;
  caption: string;
  styleTag: string;
  sourceFile: string;
}

export interface StyleReviewCard {
  id: string;
  skuId: SkuId;
  sceneId: SceneId;
  handle: string;
  wearContext: string;
  glassesFit: '안경 착용 · 간섭 적음' | '안경 착용 · 미세 틈 발생' | '맨얼굴 · 밀폐 안정' | '안경 착용 · 장시간 쾌적';
  clampNote: string;
  excerpt: string;
  tags: string[];
}

export interface BandEnergyReading {
  /** Normalized visual height 0..1 for active mode */
  activeLevel: number;
  /** Normalized visual height 0..1 for ANC OFF ghost baseline */
  ghostLevel: number;
  /** Real-time dB delta of active mode vs ANC OFF baseline */
  deltaDb: number;
}

export interface ThreeBandSnapshot {
  low: BandEnergyReading;
  mid: BandEnergyReading;
  high: BandEnergyReading;
  isPlaying: boolean;
  loopProgress: number; // 0..1
}
