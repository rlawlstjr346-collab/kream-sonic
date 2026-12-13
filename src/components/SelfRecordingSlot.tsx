import { SELF_RECORDING_LAB, selfRecordingSamples, type SelfRecordingLab } from '../data/selfRecordingLab';
import type { SkuId } from '../types/sonic';

/** Renders only when real self-recordings are registered; otherwise returns nothing (no empty box). */
export function SelfRecordingSlot({ skuId, lab = SELF_RECORDING_LAB }: { skuId?: SkuId; lab?: SelfRecordingLab | null }) {
  const samples = selfRecordingSamples(lab, skuId);
  if (!lab || samples.length === 0) return null;
  const { rig } = lab;
  return (
    <section data-testid="self-recording-slot" aria-label="자체 수음 실험" className="mt-12 border-t border-[#EBEBEB] pt-8 [word-break:keep-all]">
      <p className="text-[12px] font-semibold tracking-[0.12em] text-[#6E6E73]">SELF RECORDING LAB</p>
      <h3 className="mt-2 text-[19px] font-semibold text-[#222222]">자체 수음 실험</h3>
      <p className="mt-2 text-[15px] leading-[1.7] text-[#333333]">
        {rig.headphone} · {rig.microphone}
        {rig.distance ? ` · 거리 ${rig.distance}` : ''}
        {rig.source ? ` · ${rig.source}` : ''}
      </p>
      {lab.setupPhoto && (
        <img src={lab.setupPhoto.src} alt={lab.setupPhoto.alt} loading="lazy" className="mt-5 w-full rounded-xl border border-[#EBEBEB] bg-[#FAFAFA] object-cover" />
      )}
      <ul className="mt-5 divide-y divide-[#EBEBEB] border-y border-[#EBEBEB]">
        {samples.map((s) => (
          <li key={s.id} className="py-4">
            <p className="text-[15px] font-semibold text-[#222222]">{s.title}</p>
            {s.note && <p className="mt-1 text-[14px] leading-[1.6] text-[#555555]">{s.note}</p>}
            <audio controls preload="none" src={s.audioSrc} className="mt-3 w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}
