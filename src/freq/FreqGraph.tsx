import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { BAND_NOTES, bandOf } from './data';
import {
  CLAMP_DB, GRAPH, MORPH_MS, ZERO_Y, areaPath, dbAtFreq, formatDb, formatHz, freqOfX, lerpSeries, morphEase, splinePath,
  xOfFreq, yOfDb,
} from './curve';
import type { BandId } from './types';

const LINES = [10, 5, 0, -5, -10];
const FREQ_TICKS = [100, 1000, 10000];

function Guides() {
  return (
    <>
      {LINES.map((v) => (
        <g key={v}>
          <line x1="0" x2={GRAPH.w} y1={yOfDb(v)} y2={yOfDb(v)} className={v === 0 ? 'fq-guide fq-guide-zero' : 'fq-guide'} />
          {v !== 0 && (
            <text x={420} y={yOfDb(v) - 9} className="fq-guide-label" textAnchor="middle">
              {v > 0 ? `+${v}` : `−${Math.abs(v)}`} dB
            </text>
          )}
        </g>
      ))}
      {FREQ_TICKS.map((f) => (
        <text key={f} x={xOfFreq(f)} y={GRAPH.h - 2} className="fq-freq-label" textAnchor="middle">
          {formatHz(f)}
        </text>
      ))}
    </>
  );
}

interface Props {
  db: number[];
  deviceName: string;
  targetLabel: string;
  bandAvg: Record<BandId, number>;
}

/** ±10 dB response plot: 5 horizontal guides, translucent area + spline that morphs in 167 ms. */
export function FreqGraph({ db, deviceName, targetLabel, bandAvg }: Props) {
  const lineRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const shown = useRef<number[]>(db);
  const [hover, setHover] = useState<{ x: number; f: number; v: number } | null>(null);

  useEffect(() => {
    const from = shown.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const draw = (series: number[]) => {
      const d = splinePath(series);
      lineRef.current?.setAttribute('d', d);
      glowRef.current?.setAttribute('d', d);
      areaRef.current?.setAttribute('d', areaPath(series));
    };
    const step = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - t0) / MORPH_MS);
      const series = lerpSeries(from, db, morphEase(t));
      shown.current = series;
      draw(series);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [db]);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * GRAPH.w;
    const f = freqOfX(x);
    setHover({ x, f, v: dbAtFreq(db, f) });
  };

  const band = hover ? bandOf(hover.f) : null;
  const initial = splinePath(db);

  return (
    <div className="fq-graph">
      <svg
        viewBox={`0 0 ${GRAPH.w} ${GRAPH.h}`}
        className="fq-graph-svg"
        role="img"
        aria-label={`${deviceName} 주파수 응답, ${targetLabel} 대비 ±10 dB`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <filter id="fq-curve-glow" x="-5%" y="-30%" width="110%" height="160%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <Guides />
        <path ref={areaRef} d={areaPath(db)} className="fq-curve-area" />
        <path ref={glowRef} d={initial} className="fq-curve-glow" filter="url(#fq-curve-glow)" />
        <path ref={lineRef} d={initial} className="fq-curve-line" />
        {hover && (
          <g className="fq-crosshair" pointerEvents="none">
            <line x1={hover.x} x2={hover.x} y1={0} y2={GRAPH.h} />
            <line x1={0} x2={GRAPH.w} y1={yOfDb(hover.v)} y2={yOfDb(hover.v)} />
            <circle cx={hover.x} cy={yOfDb(hover.v)} r="7" />
          </g>
        )}
        <line x1="0" x2={GRAPH.w} y1={ZERO_Y} y2={ZERO_Y} className="fq-guide fq-guide-zero" pointerEvents="none" />
      </svg>
      {hover && band && (
        <div
          className="fq-probe"
          style={{ left: `${(hover.x / GRAPH.w) * 100}%`, top: `${(yOfDb(hover.v) / GRAPH.h) * 100}%` }}
          data-side={hover.x > GRAPH.w * 0.55 ? 'left' : 'right'}
        >
          <p className="fq-probe-num">
            {formatHz(hover.f)} <span>{formatDb(hover.v)}</span>
          </p>
          <p className="fq-probe-band">
            {band.label} · {formatHz(band.lo)}–{formatHz(band.hi)} · 대역 평균 {formatDb(bandAvg[band.id])}
          </p>
          {Math.abs(hover.v) > CLAMP_DB && <p className="fq-probe-note">그래프 범위를 넘는 값이라 가장자리에 고정해 그렸습니다.</p>}
          <p className="fq-probe-note">{BAND_NOTES[band.id]}</p>
        </div>
      )}
    </div>
  );
}

/** Speaker mode: the same ±10 dB frame with only the 0 dB reference and the official playback range. */
export function RangeOnlyGraph({ rangeHz, label }: { rangeHz: readonly [number, number]; label: string }) {
  const x0 = xOfFreq(rangeHz[0]);
  const x1 = xOfFreq(rangeHz[1]);
  return (
    <div className="fq-graph">
      <svg viewBox={`0 0 ${GRAPH.w} ${GRAPH.h}`} className="fq-graph-svg fq-graph-static" role="img" aria-label={label}>
        <rect x={x0} y={yOfDb(10)} width={x1 - x0} height={yOfDb(-10) - yOfDb(10)} className="fq-range" />
        <Guides />
        <line x1={x0} x2={x0} y1={yOfDb(10)} y2={yOfDb(-10)} className="fq-range-edge" />
        <line x1={x1} x2={x1} y1={yOfDb(10)} y2={yOfDb(-10)} className="fq-range-edge" />
        <text x={x1 - 16} y={yOfDb(2)} className="fq-range-label" textAnchor="end">
          {label}
        </text>
      </svg>
    </div>
  );
}
