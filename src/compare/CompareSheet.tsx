import type { ReactNode } from 'react';
import { IconArrowUpRight } from '../components/Icons';
import { SKUS, formatKrw } from '../data/catalog';
import { data, formatDelta, signedNum } from './analysis';
import { MISSING, ecosystemNote } from './SpecSection';
import { SKU_SPEC, SPECS, kreamSearchUrl } from './specs';
import type { PersonalAudioSpec, ProductSpec, SpeakerSpec } from './types';

type Row = { label: string; cur: ReactNode; rival: ReactNode; delta?: string | null };

const skuOfSpec = (specId: string) => SKUS.find((s) => SKU_SPEC[s.id] === specId);

function PriceCell({ spec }: { spec: ProductSpec }) {
  const sku = skuOfSpec(spec.id);
  return (
    <>
      <span className="cx-sheet-strong">{sku ? `발매가 ${formatKrw(sku.releasePrice)}` : '발매가 KREAM에서 확인'}</span>
      <a className="cx-link" href={sku ? sku.kreamUrl : kreamSearchUrl(spec.kreamKeyword)} target="_blank" rel="noopener noreferrer">
        {sku ? 'KREAM 매물 보기' : 'KREAM 매물 검색'}
        <IconArrowUpRight size={12} />
      </a>
    </>
  );
}

const orMissing = (v: string | null | undefined): ReactNode => v ?? <span className="cx-missing">{MISSING}</span>;
const diff = (a: number | null, b: number | null, unit: string) => (a === null || b === null ? null : formatDelta(a - b, unit));

function personalRows(c: PersonalAudioSpec, r: PersonalAudioSpec): Row[] {
  const zc = data.devices[c.id].zones;
  const zr = data.devices[r.id].zones;
  const zones = (z: typeof zc) => data.zones.map((x) => `${x.label} ${signedNum(z[x.id])}`).join(' · ');
  return [
    { label: '발매가 · KREAM 시세', cur: <PriceCell spec={c} />, rival: <PriceCell spec={r} /> },
    { label: '무게 · 휴대', cur: <>{c.weightNote}<small>{c.body}</small></>, rival: <>{r.weightNote}<small>{r.body}</small></>, delta: diff(c.weightG, r.weightG, 'g') },
    { label: '음색 밸런스 (dB)', cur: zones(zc), rival: zones(zr), delta: `저음 ${formatDelta(zc.bass - zr.bass)} · 고음 ${formatDelta(zc.treble - zr.treble)}` },
    {
      label: 'iOS · Android 코덱',
      cur: <>{orMissing(c.codecs?.join(' · '))}<small>{ecosystemNote(c) ?? ''}</small></>,
      rival: <>{orMissing(r.codecs?.join(' · '))}<small>{ecosystemNote(r) ?? ''}</small></>,
    },
    { label: 'ANC 차음 · 통화', cur: <>{orMissing(c.ambient)}<small>{c.call ?? `통화 마이크 ${MISSING}`}</small></>, rival: <>{orMissing(r.ambient)}<small>{r.call ?? `통화 마이크 ${MISSING}`}</small></> },
    {
      label: '배터리 (ANC ON)',
      cur: <>{c.batteryAncH === null ? orMissing(null) : `${c.batteryAncH}시간`}<small>{c.batteryNote}</small></>,
      rival: <>{r.batteryAncH === null ? orMissing(null) : `${r.batteryAncH}시간`}<small>{r.batteryNote}</small></>,
      delta: diff(c.batteryAncH, r.batteryAncH, '시간'),
    },
  ];
}

function speakerRows(c: SpeakerSpec, r: SpeakerSpec): Row[] {
  const size = (s: SpeakerSpec) => `${s.sizeMm.join(' × ')} mm`;
  return [
    { label: '발매가 · KREAM 시세', cur: <PriceCell spec={c} />, rival: <PriceCell spec={r} /> },
    { label: '무게 · 크기', cur: <>{c.weightKg} kg<small>{size(c)}</small></>, rival: <>{r.weightKg} kg<small>{size(r)}</small></>, delta: formatDelta(c.weightKg - r.weightKg, 'kg') },
    { label: '앰프 출력', cur: <>{c.ampTotalW} W<small>{c.amp}</small></>, rival: <>{r.ampTotalW} W<small>{r.amp}</small></>, delta: formatDelta(c.ampTotalW - r.ampTotalW, 'W', 0) },
    { label: '재생 대역 · 최대 음압', cur: <>{c.rangeHz[0]} Hz – 20 kHz<small>{c.maxSplDb} dB SPL @ 1 m</small></>, rival: <>{r.rangeHz[0]} Hz – 20 kHz<small>{r.maxSplDb} dB SPL @ 1 m</small></>, delta: formatDelta(c.maxSplDb - r.maxSplDb, 'dB') },
    { label: '입력 단자', cur: c.inputs, rival: r.inputs },
    { label: '조작 · 전원', cur: <>{c.controls}<small>{c.power}</small></>, rival: <>{r.controls}<small>{r.power}</small></> },
  ];
}

export function CompareSheet({ curId, rivalId }: { curId: string; rivalId: string }) {
  const c = SPECS[curId];
  const r = SPECS[rivalId];
  const rows = c.kind === 'personal' && r.kind === 'personal' ? personalRows(c, r) : speakerRows(c as SpeakerSpec, r as SpeakerSpec);
  return (
    <div className="cx-sheet" data-testid="compare-sheet" role="table" aria-label={`${c.short}와 ${r.short} 1:1 비교`}>
      <div className="cx-sheet-head" role="row">
        <span role="columnheader" className="cx-sheet-rh">항목</span>
        <span role="columnheader"><em>현재 매물</em>{c.name}</span>
        <span role="columnheader"><em>비교 매물</em>{r.name}</span>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="cx-sheet-row" role="row">
          <span role="rowheader" className="cx-sheet-rh">
            {row.label}
            {row.delta && <b className="cx-delta">Δ {row.delta}</b>}
          </span>
          <span role="cell" className="cx-sheet-cell">{row.cur}</span>
          <span role="cell" className="cx-sheet-cell">{row.rival}</span>
        </div>
      ))}
    </div>
  );
}
