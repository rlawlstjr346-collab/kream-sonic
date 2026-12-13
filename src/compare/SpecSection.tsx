import { batteryHeadline, catalogFor, groupOf } from './catalog';
import { SPECS } from './specs';
import type { PersonalAudioSpec, ProductSpec, SpeakerSpec } from './types';

export const MISSING = '공식 미기재';

/** Big line = everyday conclusion a first-time buyer gets in a second; small lines = official evidence. */
interface Cell {
  no: string;
  title: string;
  headline: string;
  evidence: (string | null)[];
}

const fmtNum = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
const isBuds = (s: PersonalAudioSpec) => s.form.includes('인이어');
/** Daily listening assumed for the "how many days" translation (shown next to the number). */
export const DAILY_HOURS = 2;

/** Everyday phone-compatibility verdict derived only from the official codec list / brand. */
export function phoneVerdict(s: PersonalAudioSpec): string {
  const c = s.codecs ?? [];
  if (c.includes('LDAC')) return '갤럭시 고음질 · 아이폰 기본 음질';
  if (c.some((x) => x.startsWith('Samsung Seamless'))) return '갤럭시 전용 고음질 · 아이폰 기본 연결';
  if (s.brand === 'Apple') return '아이폰 최적 · 갤럭시 기본 연결';
  if (c.some((x) => x.startsWith('aptX'))) return '일부 안드로이드 고음질 · 아이폰 기본 음질';
  return '아이폰 · 갤럭시 기본 음질';
}

/** Ecosystem note derived only from the listed codecs / brand features (no performance claims). */
export function ecosystemNote(s: PersonalAudioSpec): string | null {
  if (s.codecs?.includes('LDAC')) return '안드로이드는 LDAC 고음질 · 아이폰은 AAC로 연결';
  if (s.codecs?.some((c) => c.startsWith('Samsung Seamless'))) return '24bit 전용 코덱은 갤럭시 기기에서만 동작';
  if (s.codecs?.some((c) => c.startsWith('aptX'))) return 'aptX는 퀄컴 칩 안드로이드 폰에서 동작 · 아이폰은 AAC';
  if (s.brand === 'Apple') return '자동 전환 · 공간 음향 등 주요 기능은 Apple 기기 기준';
  return null;
}

/** Weight verdict + rank among every same-group product with an official weight. */
export function weightVerdict(s: PersonalAudioSpec): { word: string; rank: number; of: number } | null {
  if (s.weightG === null) return null;
  const weights = [s.id, ...catalogFor(s.id)]
    .map((id) => SPECS[id])
    .flatMap((x) => (x.kind === 'personal' && x.weightG !== null ? [x.weightG] : []))
    .sort((a, b) => a - b);
  const [light, heavy] = isBuds(s) ? [5.5, 7] : [260, 320];
  const word = s.weightG <= light ? '가벼운 편' : s.weightG <= heavy ? '보통 무게' : '무거운 편';
  return { word, rank: weights.indexOf(s.weightG) + 1, of: weights.length };
}

function personalCells(s: PersonalAudioSpec): Cell[] {
  const kind = isBuds(s) ? '이어폰' : '헤드폰';
  const w = weightVerdict(s);
  const b = batteryHeadline(s);
  const anc = s.hardware !== '노이즈 캔슬링 미탑재';
  const wiredWord = s.wired === null ? '무선 전용' : s.wired.includes('USB-C') && !s.wired.includes('3.5') ? '무선 + USB-C 유선 겸용' : '무선 + 유선 케이블 겸용';
  return [
    {
      no: '01',
      title: '착용감 · 휴대',
      headline: w ? `${fmtNum(s.weightG as number)} g · ${w.word}` : `무게 ${MISSING}`,
      evidence: [w ? `비교 ${kind} ${w.of}종 중 ${w.rank}번째로 가벼움` : null, s.weightNote, s.body, s.water ? `방수 ${s.water}` : null],
    },
    {
      no: '02',
      title: '스마트폰 궁합',
      headline: phoneVerdict(s),
      evidence: [ecosystemNote(s), s.codecs ? `지원 코덱 ${s.codecs.join(' · ')}` : '지원 코덱 목록 공식 미공개', s.multipoint ? (s.multipoint.includes('2대') ? `폰·노트북 ${s.multipoint}` : s.multipoint) : null],
    },
    {
      no: '03',
      title: '배터리 · 충전',
      headline: b ? `${b.h}시간 · 하루 ${DAILY_HOURS}시간이면 약 ${Math.floor(b.h / DAILY_HOURS)}일` : `재생 시간 ${MISSING}`,
      evidence: [
        b ? `${b.cond} 연속 ${b.h}시간${s.batteryOffH !== null && b.cond === '노캔 켜고' ? `, 끄면 ${s.batteryOffH}시간` : ''}` : null,
        s.batteryNote,
        s.quickCharge ? `급속 충전 ${s.quickCharge}` : null,
        `일수는 하루 ${DAILY_HOURS}시간 청취를 가정한 단순 계산`,
      ],
    },
    {
      no: '04',
      title: '소음 차단 (노캔)',
      headline: !anc ? '노이즈 캔슬링 없음' : s.ambient ? '노캔 + 주변 소리 듣기 지원' : '노이즈 캔슬링 탑재',
      evidence: [/ANC|NC|노이즈|캔슬링/.test(s.hardware) ? s.hardware : null, s.ambient, '차단 세기(dB)는 제조사 공식 수치 미공개'],
    },
    {
      no: '05',
      title: '통화 · 소리 샘',
      headline: s.call?.includes('빔포밍') ? '주변 소음 줄여 내 목소리 전달' : s.call ? '통화용 마이크 내장' : '핸즈프리 통화 지원',
      evidence: [s.call ?? `마이크 구성 ${MISSING}`, '소리 샘(누음) 정량 수치는 공식 미공개 · 아래 실환경 영상으로 확인'],
    },
    {
      no: '06',
      title: '연결 방식',
      headline: wiredWord,
      evidence: [s.wired, s.bluetooth ? `Bluetooth ${s.bluetooth}` : `Bluetooth 버전 ${MISSING}`],
    },
  ];
}

function speakerCells(s: SpeakerSpec): Cell[] {
  const [w, h, d] = s.sizeMm;
  return [
    {
      no: '01',
      title: '크기 · 무게',
      headline: `${s.weightKg.toFixed(2)} kg · ${s.batteryH ? '들고 다니는 휴대형' : '한자리에 두는 거치형'}`,
      evidence: [`${w} × ${h} × ${d} mm (가로 × 높이 × 깊이)`, s.drivers],
    },
    {
      no: '02',
      title: '연결 방식',
      headline: 'Bluetooth + 유선 입력',
      evidence: [`유선 입력 ${s.inputs}`, s.bluetooth ? `Bluetooth ${s.bluetooth}` : null, s.app],
    },
    {
      no: '03',
      title: '전원',
      headline: s.batteryH ? `배터리 ${s.batteryH}시간` : '콘센트 상시 전원',
      evidence: [s.power],
    },
    {
      no: '04',
      title: '음량 · 출력',
      headline: s.ampTotalW ? `앰프 총 ${s.ampTotalW} W` : `출력 ${MISSING}`,
      evidence: [s.amp, s.maxSplDb ? `최대 음압 ${fmtNum(s.maxSplDb)} dB @ 1 m` : null],
    },
    {
      no: '05',
      title: '저음 깊이',
      headline: s.rangeHz ? `${s.rangeHz[0]} Hz 저음까지 재생` : `재생 대역 ${MISSING}`,
      evidence: [s.rangeHz ? `공식 재생 대역 ${s.rangeHz[0]} Hz – ${s.rangeHz[1] / 1000} kHz` : null, '숫자가 낮을수록 더 깊은 저음까지 냅니다'],
    },
    {
      no: '06',
      title: '음색 조절 · 방수',
      headline: s.controls.includes('베이스') ? '베이스·트레블 노브로 직접 조절' : '본체 버튼 · 앱으로 조절',
      evidence: [s.controls, s.app, `방수 ${s.water}`],
    },
  ];
}

export function SpecSection({ spec }: { spec: ProductSpec }) {
  const cells = spec.kind === 'personal' ? personalCells(spec) : speakerCells(spec);
  return (
    <div className="cx-spec-grid" data-testid="spec-grid" data-group={groupOf(spec.id)}>
      {cells.map((c) => (
        <article key={c.no} className="cx-spec-cell">
          <p className="cx-micro">
            {c.no} · {c.title}
          </p>
          <p className="cx-headline">{c.headline}</p>
          <ul className="cx-evidence" aria-label={`${c.title} 공식 근거`}>
            {c.evidence.filter((e): e is string => Boolean(e)).map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
