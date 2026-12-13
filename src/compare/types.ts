export type BandId = 'sub' | 'bass' | 'mid' | 'presence' | 'sibilance' | 'air';
export type ZoneId = 'bass' | 'mid' | 'treble';
export type DeviceCategory = 'headphone' | 'earphone';
/** Picker catalog group. */
export type ProductGroup = DeviceCategory | 'speaker';

export interface Band {
  id: BandId;
  /** Everyday label shown large (e.g. 비트 타격감). */
  label: string;
  /** Engineering term shown small (e.g. 중저음). */
  tech: string;
  lo: number;
  hi: number;
}

export interface Zone {
  id: ZoneId;
  label: string;
  /** What a listener hears in the zone (e.g. 베이스 · 드럼 타격감). */
  desc: string;
  en: string;
  lo: number;
  hi: number;
}

export interface MeasuredDevice {
  name: string;
  category: DeviceCategory;
  db: number[];
  bands: Record<BandId, number>;
  zones: Record<ZoneId, number>;
}

export interface CompareData {
  source: string;
  rig: string;
  target: string;
  anchorHz: number[];
  smoothing: string;
  freqs: number[];
  bands: Band[];
  zones: Zone[];
  devices: Record<string, MeasuredDevice>;
}

export interface SourceLink {
  label: string;
  url: string;
}

/** `null` means the manufacturer's official documents we could reach do not state it. */
export interface PersonalAudioSpec {
  kind: 'personal';
  id: string;
  name: string;
  short: string;
  brand: string;
  kreamKeyword: string;
  /** Headphone weight, or one earbud. */
  weightG: number | null;
  weightNote: string;
  caseWeightG: number | null;
  form: string;
  body: string;
  water: string | null;
  bluetooth: string | null;
  codecs: string[] | null;
  multipoint: string | null;
  app: string | null;
  batteryAncH: number | null;
  /** Official play time whose ANC condition is not stated (e.g. B&W "30 hours playback"). */
  batteryRatedH?: number;
  batteryNote: string;
  batteryOffH: number | null;
  quickCharge: string | null;
  wireless: string | null;
  hardware: string;
  ambient: string | null;
  call: string | null;
  wired: string | null;
  sources: SourceLink[];
}

/** Speakers: `null` = not stated in the manufacturer's official spec. */
export interface SpeakerSpec {
  kind: 'speaker';
  id: string;
  name: string;
  short: string;
  brand: string;
  kreamKeyword: string;
  sizeMm: [number, number, number];
  weightKg: number;
  rangeHz: [number, number] | null;
  maxSplDb: number | null;
  amp: string | null;
  ampTotalW: number | null;
  drivers: string | null;
  inputs: string;
  controls: string;
  power: string;
  /** Rated battery play time; null for mains-only speakers. */
  batteryH: number | null;
  bluetooth: string | null;
  app: string | null;
  water: string;
  sources: SourceLink[];
}

export type ProductSpec = PersonalAudioSpec | SpeakerSpec;
