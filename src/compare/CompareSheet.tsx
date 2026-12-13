import { useState, type ReactNode } from 'react';
import { IconArrowUpRight } from '../components/Icons';
import { SKUS, formatKrw } from '../data/catalog';
import { data, formatDelta, signedNum } from './analysis';
import { batteryHeadline } from './catalog';
import { Chevron } from './RivalPicker';
import { MISSING, ecosystemNote, phoneVerdict } from './SpecSection';
import { SKU_SPEC, SPECS, kreamSearchUrl } from './specs';
import type { MeasuredDevice, PersonalAudioSpec, ProductSpec, SpeakerSpec } from './types';

type Row = { label: string; cur: ReactNode; rival: ReactNode; delta?: string | null };

const skuOfSpec = (specId: string) => SKUS.find((s) => SKU_SPEC[s.id] === specId);

function PriceCell({ spec }: { spec: ProductSpec }) {
  const sku = skuOfSpec(spec.id);
  return (
    <>
      <span className="cx-sheet-strong">{sku ? `발매가 ${formatKrw(sku.releasePrice)}` : '발매가 · 시세 KREAM에서 확인'}</span>
      <a className="cx-link" href={sku ? sku.kreamUrl : kreamSearchUrl(spec.kreamKeyword)} target="_blank" rel="noopener noreferrer">
        {sku ? 'KREAM 매물 보기' : 'KREAM 매물 검색'}
        <IconArrowUpRight size={12} />
      </a>
    </>
  );
}

const orMissing = (v: string | null | undefined): ReactNode => v ?? <span className="cx-missing">{MISSING}</span>;
const diff = (a: number | null, b: number | null, unit: string, digits = 1) => (a === null || b === null ? null : formatDelta(a - b, unit, digits));

/** Everyday tonal label from the measured zone averages (dB vs studio-neutral). */
export function toneWord(d: MeasuredDevice): string {
  if (d.zones.bass >= 8) return '베이스 강조형';
  if (d.zones.bass >= 4) return '저음이 풍성한 균형형';
  return '원음에 가까운 담백형';
}

function batteryCell(s: PersonalAudioSpec): ReactNode {
  const b = batteryHeadline(s);
  return (
    <>
      {b ? `${b.cond} ${b.h}시간` : orMissing(null)}
      <small>{s.batteryNote}</small>
    </>
  );
}

function personalRows(c: PersonalAudioSpec, r: PersonalAudioSpec): Row[] {
  const dc = data.devices[c.id];
  const dr = data.devices[r.id];
  const zones = (d: MeasuredDevice) => data.zones.map((x) => `${x.label} ${signedNum(d.zones[x.id])}`).join(' · ');
  const bc = batteryHeadline(c);
  const br = batteryHeadline(r);
  return [
    { label: '발매가 · KREAM 시세', cur: <PriceCell spec={c} />, rival: <PriceCell spec={r} /> },
    { label: '무게 · 휴대', cur: <>{c.weightNote}<small>{c.body}</small></>, rival: <>{r.weightNote}<small>{r.body}</small></>, delta: diff(c.weightG, r.weightG, 'g') },
    {
      label: '음색 성향',
      cur: <>{toneWord(dc)}<small>{zones(dc)} dB</small></>,
      rival: <>{toneWord(dr)}<small>{zones(dr)} dB</small></>,
      delta: `저음 ${formatDelta(dc.zones.bass - dr.zones.bass)} · 고음 ${formatDelta(dc.zones.treble - dr.zones.treble)}`,
    },
    {
      label: '아이폰 · 갤럭시 궁합',
      cur: <>{phoneVerdict(c)}<small>{c.codecs ? c.codecs.join(' · ') : `코덱 ${MISSING}`}{ecosystemNote(c) ? ` · ${ecosystemNote(c)}` : ''}</small></>,
      rival: <>{phoneVerdict(r)}<small>{r.codecs ? r.codecs.join(' · ') : `코덱 ${MISSING}`}{ecosystemNote(r) ? ` · ${ecosystemNote(r)}` : ''}</small></>,
    },
    { label: '노캔 · 통화', cur: <>{orMissing(c.ambient ?? c.hardware)}<small>{c.call ?? `통화 마이크 ${MISSING}`}</small></>, rival: <>{orMissing(r.ambient ?? r.hardware)}<small>{r.call ?? `통화 마이크 ${MISSING}`}</small></> },
    {
      label: '배터리 (연속 재생)',
      cur: batteryCell(c),
      rival: batteryCell(r),
      delta: bc && br && bc.cond === br.cond ? formatDelta(bc.h - br.h, '시간', 0) : null,
    },
  ];
}

function speakerRows(c: SpeakerSpec, r: SpeakerSpec): Row[] {
  const size = (s: SpeakerSpec) => `${s.sizeMm.join(' × ')} mm`;
  const range = (s: SpeakerSpec) => (s.rangeHz ? `${s.rangeHz[0]} Hz – ${s.rangeHz[1] / 1000} kHz` : null);
  const spl = (s: SpeakerSpec) => (s.maxSplDb ? `최대 ${s.maxSplDb} dB SPL @ 1 m` : `최대 음압 ${MISSING}`);
  const amp = (s: SpeakerSpec) => (s.ampTotalW ? `${s.ampTotalW} W` : null);
  return [
    { label: '발매가 · KREAM 시세', cur: <PriceCell spec={c} />, rival: <PriceCell spec={r} /> },
    { label: '무게 · 크기', cur: <>{c.weightKg} kg<small>{size(c)}</small></>, rival: <>{r.weightKg} kg<small>{size(r)}</small></>, delta: formatDelta(c.weightKg - r.weightKg, 'kg', 2) },
    { label: '앰프 출력', cur: <>{orMissing(amp(c))}<small>{c.amp ?? ''}</small></>, rival: <>{orMissing(amp(r))}<small>{r.amp ?? ''}</small></>, delta: diff(c.ampTotalW, r.ampTotalW, 'W', 0) },
    { label: '재생 대역 · 최대 음압', cur: <>{orMissing(range(c))}<small>{spl(c)}</small></>, rival: <>{orMissing(range(r))}<small>{spl(r)}</small></>, delta: diff(c.maxSplDb, r.maxSplDb, 'dB') },
    { label: '전원 · 배터리', cur: <>{c.batteryH ? `배터리 ${c.batteryH}시간` : '콘센트 상시 전원'}<small>{c.power}</small></>, rival: <>{r.batteryH ? `배터리 ${r.batteryH}시간` : '콘센트 상시 전원'}<small>{r.power}</small></> },
    { label: '입력 · 방수', cur: <>{c.inputs}<small>방수 {c.water}</small></>, rival: <>{r.inputs}<small>방수 {r.water}</small></> },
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
        <span role="columnheader"><em>비교 대상</em>{r.name}</span>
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

const manwon = (krw: number) => `${(krw / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 1 })}만 원`;

/** Preview hint on the collapsed toggle: weight gap + release-price gap when both are official/known. */
export function drawerHint(curId: string, rivalId: string): string {
  const c = SPECS[curId];
  const r = SPECS[rivalId];
  const parts: string[] = [];
  if (c.kind === 'personal' && r.kind === 'personal' && c.weightG !== null && r.weightG !== null && c.weightG !== r.weightG) {
    const d = c.weightG - r.weightG;
    parts.push(`${Number((Math.abs(d)).toFixed(1))} g 더 ${d < 0 ? '가벼움' : '무거움'}`);
  } else if (c.kind === 'speaker' && r.kind === 'speaker' && c.weightKg !== r.weightKg) {
    const d = c.weightKg - r.weightKg;
    parts.push(`${Math.abs(d).toFixed(2)} kg 더 ${d < 0 ? '가벼움' : '무거움'}`);
  }
  const pc = skuOfSpec(curId);
  const pr = skuOfSpec(rivalId);
  if (pc && pr && pc.releasePrice !== pr.releasePrice) parts.push(`발매가 ${manwon(Math.abs(pc.releasePrice - pr.releasePrice))} 차이`);
  else parts.push('시세는 KREAM 검색 연결');
  return parts.join(' · ');
}

/** Collapsed-by-default 1:1 sheet attached under the chart; the toggle previews the key gaps. */
export function CompareDrawer({ curId, rivalId, defaultOpen = false }: { curId: string; rivalId: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const c = SPECS[curId];
  const r = SPECS[rivalId];
  return (
    <div className="cx-drawer" data-open={open} data-testid="compare-drawer">
      <button type="button" className="cx-drawer-toggle" aria-expanded={open} aria-controls="cx-drawer-body" data-testid="compare-toggle" onClick={() => setOpen((o) => !o)}>
        <span className="cx-drawer-title">
          <b>
            {c.short} vs {r.short}
          </b>
          <span>{` · 스펙 · 시세 1:1 상세 비교 ${open ? '접기' : '보기'}`}</span>
        </span>
        <span className="cx-drawer-hint">{drawerHint(curId, rivalId)}</span>
        <Chevron className="cx-chev cx-drawer-chev" />
      </button>
      <div id="cx-drawer-body" className="cx-drawer-body" inert={!open} aria-hidden={!open}>
        <div className="cx-drawer-inner">
          <CompareSheet curId={curId} rivalId={rivalId} />
        </div>
      </div>
    </div>
  );
}
