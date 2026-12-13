import { data, formatDelta, readingSummary, signedNum } from './analysis';
import { formatHz, xOfFreq } from './curve';
import { OverlayChart } from './OverlayChart';
import { SPECS } from './specs';
import type { SpeakerSpec } from './types';

interface PickerProps {
  ids: string[];
  value: string;
  onChange: (id: string) => void;
}

/** Competitor pills (radio group). */
export function RivalPicker({ ids, value, onChange }: PickerProps) {
  return (
    <div className="cx-picker" role="radiogroup" aria-label="비교 매물 선택">
      <span className="cx-picker-label">비교 매물</span>
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          data-rival={id}
          className="cx-pill"
          onClick={() => onChange(id)}
        >
          {SPECS[id].short}
        </button>
      ))}
    </div>
  );
}

const BAR_RANGE = 12;

function BandBars({ curId, rivalId }: { curId: string; rivalId: string }) {
  const cur = data.devices[curId];
  const rival = data.devices[rivalId];
  // Each bar spans half the track from the 0 dB line; negative scale mirrors it to the left.
  const scale = (v: number) => (Math.max(-BAR_RANGE, Math.min(BAR_RANGE, v)) / BAR_RANGE).toFixed(4);
  return (
    <div className="cx-bars" data-testid="band-bars">
      {data.bands.map((b) => {
        const a = cur.bands[b.id];
        const r = rival.bands[b.id];
        return (
          <div key={b.id} className="cx-bar-row">
            <div className="cx-bar-label">
              <span>{b.label}</span>
              <small>
                {formatHz(b.lo)}–{formatHz(b.hi)}
              </small>
            </div>
            <div className="cx-bar-track" aria-hidden="true">
              <i className="cx-bar-zero" />
              <i className="cx-bar cx-bar-rival" style={{ transform: `scaleX(${scale(r)})` }} />
              <i className="cx-bar cx-bar-cur" style={{ transform: `scaleX(${scale(a)})` }} />
            </div>
            <div className="cx-bar-nums">
              <b>{signedNum(a)}</b>
              <span>{signedNum(r)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AcousticPersonal({ curId, rivalId }: { curId: string; rivalId: string }) {
  const cur = data.devices[curId];
  const rival = data.devices[rivalId];
  const curShort = SPECS[curId].short;
  const rivalShort = SPECS[rivalId].short;
  return (
    <div className="cx-acoustic">
      <div className="cx-legend" aria-hidden="true">
        <span><i className="cx-key cx-key-cur" />{curShort} · 현재 매물</span>
        <span><i className="cx-key cx-key-rival" />{rivalShort} · 비교 매물</span>
        <span><i className="cx-key cx-key-target" />스튜디오 중립 0 dB</span>
      </div>
      <OverlayChart cur={cur} curShort={curShort} rival={rival} rivalShort={rivalShort} />

      <div className="cx-acoustic-foot">
        <div>
          <p className="cx-micro">6대 대역 평균 편차 (dB) · 굵은 막대 {curShort} / 옅은 막대 {rivalShort}</p>
          <BandBars curId={curId} rivalId={rivalId} />
        </div>
        <div className="cx-reading">
          <p className="cx-micro">구매자 언어 판독</p>
          <p className="cx-reading-line" data-testid="reading-line">
            {readingSummary(cur, rival, rivalShort)}
          </p>
          <dl className="cx-facts cx-facts-tight">
            <div><dt>계측 장비</dt><dd>{data.rig}</dd></div>
            <div><dt>기준 타깃</dt><dd>{data.target}</dd></div>
            <div><dt>음압 매칭</dt><dd>{data.anchorHz[0]} Hz–{data.anchorHz[1] / 1000} kHz 평균 = 0 dB · {data.smoothing} 스무딩</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}

/** Speakers: no openly licensed anechoic curves exist, so the same Bass/Mid/Treble frame shows official ranges only. */
export function AcousticSpeaker({ curId, rivalId }: { curId: string; rivalId: string }) {
  const cur = SPECS[curId] as SpeakerSpec;
  const rival = SPECS[rivalId] as SpeakerSpec;
  const rows = [cur, rival];
  const W = 960;
  return (
    <div className="cx-acoustic">
      <div className="cx-range" data-testid="speaker-range">
        <svg viewBox={`0 0 ${W} 190`} className="cx-range-svg" role="img" aria-label={`${cur.short}와 ${rival.short}의 공식 재생 대역`}>
          {data.zones.map((z, i) => {
            const x0 = xOfFreq(z.lo);
            const x1 = xOfFreq(z.hi);
            return (
              <g key={z.id}>
                {i > 0 && <line x1={x0} x2={x0} y1={0} y2={160} className="cx-zone-line" />}
                <text x={(x0 + x1) / 2} y={14} textAnchor="middle" className="cx-svg-zone">
                  {z.label}
                <tspan className="cx-zone-en"> · {z.en.toUpperCase()}</tspan>
                </text>
              </g>
            );
          })}
          {rows.map((s, i) => {
            const y = 48 + i * 56;
            const x0 = xOfFreq(s.rangeHz[0]);
            const x1 = xOfFreq(s.rangeHz[1]);
            return (
              <g key={s.id}>
                <rect x={x0} y={y} width={x1 - x0} height={22} rx={3} className={i === 0 ? 'cx-range-cur' : 'cx-range-rival'} />
                <text x={x0 + 10} y={y + 16} className={i === 0 ? 'cx-range-text-cur' : 'cx-range-text'}>
                  {s.short} · {s.rangeHz[0]} Hz – {s.rangeHz[1] / 1000} kHz
                </text>
              </g>
            );
          })}
          {[20, 100, 1000, 10000, 20000].map((f, i, a) => (
            <text key={f} x={xOfFreq(f)} y={184} className="cx-svg-axis" textAnchor={i === 0 ? 'start' : i === a.length - 1 ? 'end' : 'middle'}>
              {formatHz(f)}
            </text>
          ))}
        </svg>
      </div>
      <div className="cx-acoustic-foot">
        <div className="cx-reading">
          <p className="cx-micro">체급 판독</p>
          <p className="cx-reading-line" data-testid="reading-line">
            {cur.short}는 {rival.short} 대비 최대 음압 {formatDelta(cur.maxSplDb - rival.maxSplDb)}, 앰프 총출력 {formatDelta(cur.ampTotalW - rival.ampTotalW, 'W', 0)}, 무게{' '}
            {formatDelta(cur.weightKg - rival.weightKg, 'kg')}이며 저역 재생 하한은 {cur.rangeHz[0]} Hz 대 {rival.rangeHz[0]} Hz입니다. 음색은 상단 베이스·트레블 노브와 앱 EQ로 조정합니다.
          </p>
        </div>
        <p className="cx-note">
          블루투스 스피커는 공개 라이선스로 배포된 무향실·클리펠 계측 곡선이 없어 제조사 공식 재생 대역만 같은 3구간 틀 위에 표기합니다. 실제 방 안 울림은 아래 실환경 수음 영상으로 확인하세요.
        </p>
      </div>
    </div>
  );
}
