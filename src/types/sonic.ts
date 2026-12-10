export type SkuId = '62649' | '348143' | '178459' | '190148' | '109976';

export type AudioCategory = 'headphone' | 'earphone' | 'speaker';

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
  /** Exact second where real ambient ANC or room sound test begins (skips intro) */
  defaultStart: number;
  chapters: VideoChapter[];
}

export interface SkuItem {
  id: SkuId;
  category: AudioCategory;
  categoryLabel: string;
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
