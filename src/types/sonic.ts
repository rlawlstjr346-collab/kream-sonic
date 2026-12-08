export type SkuId = '348143' | '539228' | '699225' | '508272';

export interface VideoChapter {
  label: string;
  timeLabel: string;
  seconds: number;
}

export interface BinauralVideo {
  videoId: string;
  channel: string;
  title: string;
  watchUrl: string;
  /** Exact second where real ambient noise ANC OFF <-> ANC ON testing begins (skips intro) */
  defaultStart: number;
  chapters: VideoChapter[];
}

export interface SkuItem {
  id: SkuId;
  brand: string;
  shortName: string;
  koName: string;
  enName: string;
  modelNumber: string;
  releaseDate: string;
  releasePrice: number;
  color: string;
  kreamUrl: string;
  imagePath: string;
  video: BinauralVideo;
}
