export type BandId = 'sub' | 'bass' | 'mid' | 'presence' | 'sibilance' | 'air';
export type DeckId = 'headphone' | 'earphone';

export interface FreqDevice {
  id: string;
  label: string;
  name: string;
  housing: string;
  weight: string;
  driver: string;
  fir: string;
  bands: Record<BandId, number>;
  anchorDb: number;
  db: number[];
}

export interface FreqDeck {
  label: string;
  target: string;
  rig: string;
  devices: FreqDevice[];
}

export interface FreqReceiver {
  id: string;
  label: string;
  name: string;
  source: string;
  fir: string;
}

export interface FreqBand {
  id: BandId;
  label: string;
  lo: number;
  hi: number;
}

export interface FreqData {
  source: string;
  anchorHz: number[];
  normalization: string;
  sampleRate: number;
  taps: number;
  centerTap: number;
  loopSamples: number;
  loopSec: number;
  loudnessTargetLufs: number;
  masterHeadroomDb: number;
  loopSource: { title: string; page: string; license: string };
  bands: FreqBand[];
  freqs: number[];
  decks: Record<DeckId, FreqDeck>;
  receivers: FreqReceiver[];
  loops: Record<string, { lufs: number; truePeakDb: number; samples: number }>;
}
