import type { SkuId } from '../types/sonic';

/**
 * Self-recording lab slot (HD 600 reference headphone × MKH 416 shotgun mic).
 *
 * Nothing renders until real recordings exist. To publish one:
 *   1. drop the file under public/audio/self/ (and an optional photo under public/images/self/)
 *   2. set SELF_RECORDING_LAB below, e.g.
 *      export const SELF_RECORDING_LAB: SelfRecordingLab | null = {
 *        rig: { headphone: 'Sennheiser HD 600', microphone: 'Sennheiser MKH 416', distance: '30 cm', source: '동일 음원 · 동일 볼륨' },
 *        setupPhoto: { src: '/images/self/setup.webp', alt: 'HD 600 × MKH 416 수음 세팅' },
 *        samples: [{ id: 'xm5-leak', skuId: '62649', title: 'WH-1000XM5 · 외부 누음', audioSrc: '/audio/self/xm5-leak.mp3' }],
 *      };
 * A sample with `skuId` also appears on that product page; without it, only on /note.
 */
export interface SelfRecordingSample {
  id: string;
  title: string;
  /** Path under public/ (.wav or .mp3). */
  audioSrc: string;
  skuId?: SkuId;
  note?: string;
}

export interface SelfRecordingLab {
  rig: { headphone: string; microphone: string; distance?: string; source?: string };
  setupPhoto?: { src: string; alt: string };
  samples: SelfRecordingSample[];
}

export const SELF_RECORDING_LAB: SelfRecordingLab | null = null;

/** Samples to show: all of them on /note, or only those tagged with the given SKU on a product page. */
export function selfRecordingSamples(lab: SelfRecordingLab | null, skuId?: SkuId): SelfRecordingSample[] {
  if (!lab) return [];
  return skuId ? lab.samples.filter((s) => s.skuId === skuId) : lab.samples;
}
