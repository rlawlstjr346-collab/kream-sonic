export type BandId = 'sub' | 'bass' | 'mid' | 'presence' | 'sibilance' | 'air';
export type ZoneId = 'bass' | 'mid' | 'treble';
export type DeviceCategory = 'headphone' | 'earphone';

export interface Band {
  id: BandId;
  label: string;
  lo: number;
  hi: number;
}

export interface Zone {
  id: ZoneId;
  label: string;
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

export interface SpeakerSpec {
  kind: 'speaker';
  id: string;
  name: string;
  short: string;
  brand: string;
  kreamKeyword: string;
  sizeMm: [number, number, number];
  weightKg: number;
  rangeHz: [number, number];
  maxSplDb: number;
  amp: string;
  ampTotalW: number;
  drivers: string;
  inputs: string;
  controls: string;
  power: string;
  bluetooth: string;
  app: string;
  water: string;
  sources: SourceLink[];
}

export type ProductSpec = PersonalAudioSpec | SpeakerSpec;
