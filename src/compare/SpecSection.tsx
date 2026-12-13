import type { ReactNode } from 'react';
import type { PersonalAudioSpec, ProductSpec, SpeakerSpec } from './types';

export const MISSING = '공식 미기재';

interface Cell {
  no: string;
  title: string;
  kpi: string | null;
  unit?: string;
  kpiCaption: string;
  facts: [string, string | null][];
}

const CODEC_RANK = ['LDAC', 'Samsung Seamless Codec (24bit)', 'LC3', 'AAC', 'SBC'];
/** The highest-fidelity codec on the official list, used as the KPI headline. */
const headlineCodec = (codecs: string[] | null) =>
  codecs ? (CODEC_RANK.find((c) => codecs.includes(c)) ?? codecs[0]).replace('Samsung Seamless Codec (24bit)', 'SSC') : null;

const fmtNum = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** Ecosystem note derived only from the listed codecs / brand features (no performance claims). */
export function ecosystemNote(s: PersonalAudioSpec): string | null {
  if (s.codecs?.includes('LDAC')) return 'LDAC는 Android 고음질 코덱 · iPhone은 AAC로 연결';
  if (s.codecs?.some((c) => c.startsWith('Samsung Seamless'))) return 'SSC는 Galaxy 기기 전용 코덱';
  if (s.brand === 'Apple') return '자동 전환 · 공간 음향 등 주요 기능은 Apple 기기 기준';
  return null;
}

function personalCells(s: PersonalAudioSpec): Cell[] {
  return [
    {
      no: '01',
      title: '물리 체급 · 착용 휴대',
      kpi: s.weightG === null ? null : fmtNum(s.weightG),
      unit: 'g',
      kpiCaption: s.weightNote,
      facts: [['형태', s.form], ['휴대', s.body], ['방수', s.water]],
    },
    {
      no: '02',
      title: 'OS 생태계 · 코덱 궁합',
      kpi: headlineCodec(s.codecs),
      kpiCaption: s.codecs ? `지원 코덱 ${s.codecs.join(' · ')}` : '지원 코덱 공식 미공개',
      facts: [['생태계', ecosystemNote(s)], ['멀티 연결', s.multipoint], ['앱 · EQ', s.app]],
    },
    {
      no: '03',
      title: '배터리 · 전원',
      kpi: s.batteryAncH === null ? null : fmtNum(s.batteryAncH),
      unit: '시간',
      kpiCaption: `ANC ON 연속 재생 · ${s.batteryNote}`,
      facts: [['ANC OFF', s.batteryOffH === null ? null : `${s.batteryOffH}시간`], ['급속 충전', s.quickCharge], ['무선 충전', s.wireless]],
    },
    {
      no: '04',
      title: '차음 · 음향 하드웨어',
      kpi: null,
      kpiCaption: s.hardware,
      facts: [['주변음', s.ambient], ['계측', '아래 ±10 dB 실측 곡선 참고']],
    },
    {
      no: '05',
      title: '통화 · 정숙 환경 누음',
      kpi: null,
      kpiCaption: s.call ?? '통화 마이크 구성 공식 미기재',
      facts: [['누음', '정량 수치 공식 미공개 · 실환경 수음으로 확인'], ['구조', s.form]],
    },
    {
      no: '06',
      title: '유선 · 단자 규격',
      kpi: s.bluetooth,
      kpiCaption: s.bluetooth ? `Bluetooth ${s.bluetooth}` : 'Bluetooth 버전 공식 미기재',
      facts: [['유선', s.wired]],
    },
  ];
}

function speakerCells(s: SpeakerSpec): Cell[] {
  const [w, h, d] = s.sizeMm;
  return [
    { no: '01', title: '물리 체급 · 설치 형태', kpi: s.weightKg.toFixed(2), unit: 'kg', kpiCaption: `${w} × ${h} × ${d} mm (가로 × 높이 × 깊이)`, facts: [['구조', s.drivers], ['방수', s.water]] },
    { no: '02', title: '연결 · 앱 궁합', kpi: s.bluetooth.split(' ')[0], kpiCaption: `Bluetooth ${s.bluetooth}`, facts: [['앱 · EQ', s.app]] },
    { no: '03', title: '전원', kpi: 'AC', kpiCaption: '배터리 없는 상시 전원형', facts: [['입력', s.power]] },
    { no: '04', title: '출력 · 음향 하드웨어', kpi: String(s.ampTotalW), unit: 'W', kpiCaption: s.amp, facts: [['조작', s.controls]] },
    { no: '05', title: '공간 음압 · 재생 대역', kpi: fmtNum(s.maxSplDb), unit: 'dB', kpiCaption: '최대 음압 @ 1 m', facts: [['재생 대역', `${s.rangeHz[0]} Hz – ${s.rangeHz[1] / 1000} kHz`]] },
    { no: '06', title: '유선 · 단자 규격', kpi: null, kpiCaption: s.inputs, facts: [['무선', `Bluetooth ${s.bluetooth}`]] },
  ];
}

function Value({ v }: { v: string | null }): ReactNode {
  return v === null ? <span className="cx-missing">{MISSING}</span> : v;
}

export function SpecSection({ spec }: { spec: ProductSpec }) {
  const cells = spec.kind === 'personal' ? personalCells(spec) : speakerCells(spec);
  return (
    <div className="cx-spec-grid" data-testid="spec-grid">
      {cells.map((c) => (
        <article key={c.no} className="cx-spec-cell">
          <p className="cx-micro">
            {c.no} · {c.title}
          </p>
          <p className={c.kpi ? 'cx-kpi' : 'cx-kpi cx-kpi-text'}>
            {c.kpi ?? c.kpiCaption}
            {c.kpi && c.unit && <span className="cx-kpi-unit">{c.unit}</span>}
          </p>
          {c.kpi && <p className="cx-kpi-caption">{c.kpiCaption}</p>}
          <dl className="cx-facts">
            {c.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <Value v={v} />
                </dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
    </div>
  );
}
