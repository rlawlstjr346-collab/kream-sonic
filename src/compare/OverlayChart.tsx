import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { data, formatDelta } from './analysis';
import { CLAMP_DB, GRAPH, MORPH_MS, ZERO_Y, dbAtFreq, formatHz, freqOfX, lerpSeries, morphEase, splinePath, xOfFreq, yOfDb } from './curve';
import type { MeasuredDevice } from './types';

const LINES = [10, 5, 0, -5, -10];
const FREQ_TICKS = [20, 100, 1000, 10000, 20000];

/** Morph one SVG path toward `target` in MORPH_MS with the shared ease (transform-free, rAF only). */
function useMorphPath(target: number[] | null) {
  const ref = useRef<SVGPathElement>(null);
  const shown = useRef<number[] | null>(target);
  // Layout effect: start from the previous curve before paint, so the new target never flashes.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !target) return;
    const from = shown.current ?? target;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - t0) / MORPH_MS);
      const s = lerpSeries(from, target, morphEase(t));
      shown.current = s;
      el.setAttribute('d', splinePath(s));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return ref;
}

interface Props {
  cur: MeasuredDevice;
  curShort: string;
  rival: MeasuredDevice;
  rivalShort: string;
}

export function OverlayChart({ cur, curShort, rival, rivalShort }: Props) {
  const curRef = useMorphPath(cur.db);
  const rivalRef = useMorphPath(rival.db);
  const [hover, setHover] = useState<{ x: number; f: number } | null>(null);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(GRAPH.w, ((e.clientX - r.left) / r.width) * GRAPH.w));
    setHover({ x, f: freqOfX(x) });
  };

  const a = hover ? dbAtFreq(cur.db, hover.f) : 0;
  const b = hover ? dbAtFreq(rival.db, hover.f) : 0;
  const zone = hover ? data.zones.find((z) => hover.f >= z.lo && hover.f < z.hi) ?? data.zones[2] : null;

  const px = (x: number) => `${((x / GRAPH.w) * 100).toFixed(3)}%`;
  const py = (y: number) => `${((y / GRAPH.h) * 100).toFixed(3)}%`;

  return (
    <div className="cx-chart" data-testid="overlay-chart">
      {/* Lines live in a non-uniformly scaled SVG; every label/dot is an HTML overlay placed by the
          same x/y math, so the plot can be taller on phones without distorting text. */}
      <div className="cx-plot" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
        <svg
          viewBox={`0 0 ${GRAPH.w} ${GRAPH.h}`}
          preserveAspectRatio="none"
          className="cx-chart-svg"
          role="img"
          aria-label={`${curShort}(실선)와 ${rivalShort}(점선)의 주파수 응답, 스튜디오 중립 0 dB 기준 ±10 dB`}
        >
          {data.zones.slice(1).map((z) => (
            <line key={z.id} x1={xOfFreq(z.lo)} x2={xOfFreq(z.lo)} y1={2} y2={yOfDb(-CLAMP_DB)} className="cx-zone-line" />
          ))}
          {LINES.map((v) => (
            <line key={v} x1="0" x2={GRAPH.w} y1={yOfDb(v)} y2={yOfDb(v)} className={v === 0 ? 'cx-guide cx-guide-zero' : 'cx-guide'} />
          ))}
          <path ref={rivalRef} d={splinePath(rival.db)} className="cx-curve-rival" />
          <path ref={curRef} d={splinePath(cur.db)} className="cx-curve-cur" />
          {hover && <line x1={hover.x} x2={hover.x} y1={26} y2={yOfDb(-CLAMP_DB)} className="cx-crosshair" />}
        </svg>

        <div className="cx-overlay" aria-hidden="true">
          {data.zones.map((z) => (
            <span key={z.id} className="cx-zone-label" style={{ left: px((xOfFreq(z.lo) + xOfFreq(z.hi)) / 2), top: py(16) }}>
              {z.label}
              <span className="cx-zone-en"> · {z.en.toUpperCase()}</span>
            </span>
          ))}
          {LINES.map((v) => (
            <span key={v} className="cx-axis-label cx-axis-y" style={{ top: py(yOfDb(v)) }}>
              {v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '0'} dB
            </span>
          ))}
          <span className="cx-target-label" style={{ top: py(ZERO_Y) }}>
            스튜디오 중립 타깃
          </span>
          {FREQ_TICKS.map((f, i) => (
            <span
              key={f}
              className="cx-axis-label cx-axis-x"
              data-align={i === 0 ? 'start' : i === FREQ_TICKS.length - 1 ? 'end' : 'middle'}
              style={{ left: px(xOfFreq(f)) }}
            >
              {formatHz(f)}
            </span>
          ))}
          {hover && (
            <>
              <i className="cx-dot cx-dot-rival" style={{ left: px(hover.x), top: py(yOfDb(b)) }} />
              <i className="cx-dot cx-dot-cur" style={{ left: px(hover.x), top: py(yOfDb(a)) }} />
            </>
          )}
        </div>
      </div>

      {hover && zone && (
        <div
          className="cx-tip"
          style={{ left: `${(hover.x / GRAPH.w) * 100}%` }}
          data-side={hover.x > GRAPH.w * 0.6 ? 'left' : 'right'}
          role="status"
        >
          <p className="cx-tip-hz">
            {formatHz(hover.f)} <span>{zone.label} · {zone.en}</span>
          </p>
          <dl>
            <div>
              <dt><i className="cx-key cx-key-cur" />{curShort}</dt>
              <dd>{formatDelta(a)}</dd>
            </div>
            <div>
              <dt><i className="cx-key cx-key-rival" />{rivalShort}</dt>
              <dd>{formatDelta(b)}</dd>
            </div>
            <div className="cx-tip-delta">
              <dt>격차 Δ</dt>
              <dd>{formatDelta(a - b)}</dd>
            </div>
          </dl>
          {Math.max(Math.abs(a), Math.abs(b)) > 10 && <p className="cx-tip-note">±10 dB 밖 값은 그래프 가장자리에 고정해 그립니다.</p>}
        </div>
      )}
    </div>
  );
}
