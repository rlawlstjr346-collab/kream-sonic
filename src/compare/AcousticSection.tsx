import { data, formatDelta, readingSummary, signedNum } from './analysis';
import { formatHz, xOfFreq } from './curve';
import { OverlayChart } from './OverlayChart';
import { SPECS } from './specs';
import type { SpeakerSpec } from './types';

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
                {b.tech} {formatHz(b.lo)}–{formatHz(b.hi)}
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
      <p className="cx-howto" data-testid="chart-howto">
        <b>그래프 읽는 법</b>
        <span>0 dB 실선 = 원음 기준 · 선이 위로 올라갈수록 소리가 풍성하고, 아래로 내려갈수록 자극 없이 부드러움</span>
      </p>
      <div className="cx-legend" aria-hidden="true">
        <span><i className="cx-key cx-key-cur" />{curShort} · 현재 매물</span>
        <span><i className="cx-key cx-key-rival" />{rivalShort} · 비교 대상</span>
        <span><i className="cx-key cx-key-target" />원음 기준 0 dB</span>
      </div>
      <OverlayChart cur={cur} curShort={curShort} rival={rival} rivalShort={rivalShort} />
      <ul className="cx-zone-key" aria-label="구간 안내">
        {data.zones.map((z) => (
          <li key={z.id}>
            <b>{z.label}</b> {z.desc}
          </li>
        ))}
      </ul>

      <div className="cx-acoustic-foot">
        <div>
          <p className="cx-micro">6대 대역 원음 대비 (dB) · 진한 막대 {curShort} / 옅은 막대 {rivalShort}</p>
          <BandBars curId={curId} rivalId={rivalId} />
        </div>
        <div className="cx-reading">
          <p className="cx-micro">한 줄 판독 · {rivalShort} 대비 어떤 음악에 유리한가</p>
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

/** Speakers: no openly licensed anechoic curves exist, so the same 저음/중음/고음 frame shows official ranges only. */
export function AcousticSpeaker({ curId, rivalId }: { curId: string; rivalId: string }) {
  const cur = SPECS[curId] as SpeakerSpec;
  const rival = SPECS[rivalId] as SpeakerSpec;
  const rows = [cur, rival];
  const W = 960;
  const parts: string[] = [];
  if (cur.maxSplDb && rival.maxSplDb) parts.push(`최대 음량 ${formatDelta(cur.maxSplDb - rival.maxSplDb)}`);
  if (cur.ampTotalW && rival.ampTotalW) parts.push(`앰프 출력 ${formatDelta(cur.ampTotalW - rival.ampTotalW, 'W', 0)}`);
  parts.push(`무게 ${formatDelta(cur.weightKg - rival.weightKg, 'kg', 2)}`);
  const low =
    cur.rangeHz && rival.rangeHz
      ? cur.rangeHz[0] === rival.rangeHz[0]
        ? `가장 낮은 저음은 둘 다 ${cur.rangeHz[0]} Hz까지 냅니다.`
        : `가장 낮은 저음은 ${cur.rangeHz[0]} Hz 대 ${rival.rangeHz[0]} Hz로 ${cur.rangeHz[0] < rival.rangeHz[0] ? cur.short : rival.short} 쪽이 더 깊게 내려갑니다.`
      : `${rival.rangeHz ? cur.short : rival.short}의 재생 대역은 공식 미기재입니다.`;
  return (
    <div className="cx-acoustic">
      <p className="cx-howto">
        <b>그래프 읽는 법</b>
        <span>막대가 왼쪽으로 길수록 더 깊은 저음까지 재생 · 제조사 공식 재생 대역 기준</span>
      </p>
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
                </text>
              </g>
            );
          })}
          {rows.map((s, i) => {
            const y = 48 + i * 56;
            if (!s.rangeHz) {
              return (
                <text key={s.id} x={12} y={y + 16} className="cx-range-text">
                  {s.short} · 재생 대역 공식 미기재
                </text>
              );
            }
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
      <ul className="cx-zone-key cx-zone-key-on" aria-label="구간 안내">
        {data.zones.map((z) => (
          <li key={z.id}>
            <b>{z.label}</b> {z.desc}
          </li>
        ))}
      </ul>
      <div className="cx-acoustic-foot">
        <div className="cx-reading">
          <p className="cx-micro">한 줄 판독 · {rival.short} 대비</p>
          <p className="cx-reading-line" data-testid="reading-line">
            {cur.short}는 {rival.short} 대비 {parts.join(', ')}이며, {low} {cur.batteryH ? '' : `${cur.short}는 콘센트에 꽂아 두는 거치형${rival.batteryH ? `이고 ${rival.short}는 배터리 ${rival.batteryH}시간 휴대형` : ''}입니다.`}
          </p>
        </div>
        <p className="cx-note">
          블루투스 스피커는 공개 라이선스로 배포된 무향실 계측 곡선이 없어 제조사 공식 재생 대역만 같은 3구간 틀 위에 표기합니다. 실제 방 안 울림은 아래 실환경 수음 영상으로 확인하세요.
        </p>
      </div>
    </div>
  );
}
