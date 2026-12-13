import { useCallback, useEffect, useRef, useState } from 'react';
import type { SkuItem } from '../types/sonic';
import { IconArrowUpRight } from '../components/Icons';
import { SectionHeader } from '../components/SectionHeader';
import { formatDb } from './curve';
import { LOOPS, SKU_FOCUS, STANMORE_SPEC, bands, data, dbTone, focusIndex, receivers, toneSummary, type LoopId } from './data';
import { FreqEngine } from './engine';
import { FreqGraph, RangeOnlyGraph } from './FreqGraph';
import { Silhouette } from './Silhouettes';
import { TILE_COUNT, TILE_SEC, TOTAL_SEC, jumpPosition } from './timeline';
import type { DeckId, FreqDeck } from './types';
import './freq.css';

/** Tile pitch in 960-unit track space: 6 tiles + 5 gaps span the track width. */
const TILE_GAP = 8;
const TILE_W = (960 - TILE_GAP * (TILE_COUNT - 1)) / TILE_COUNT;
const TILE_PITCH = TILE_W + TILE_GAP;
const pct = (u: number) => `${((u / 960) * 100).toFixed(4)}%`;

const HINT = '이어폰·헤드폰 착용 권장 · 스튜디오 중립 0 dB 기준 실측 비교';

/** Pause the YouTube field recording above (embed is built with enablejsapi=1). */
const pauseFieldVideo = () => {
  const msg = JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] });
  document
    .querySelectorAll<HTMLIFrameElement>('[data-testid="binaural-youtube-iframe"]')
    .forEach((f) => f.contentWindow?.postMessage(msg, 'https://www.youtube.com'));
};

const glyphId = (deck: DeckId, id: string) => (deck === 'earphone' && id === 'reference' ? 'iem-reference' : id);

export function FreqDeckSection({ sku }: { sku: SkuItem }) {
  const focus = SKU_FOCUS[sku.id];
  return (
    <section
      aria-label="주파수 응답 실측 분석"
      data-testid="freq-deck-section"
      data-deck={focus?.deck ?? 'speaker'}
      className="mt-16 border-t border-[#EBEBEB] pt-12"
    >
      {focus ? <Deck key={focus.deck} deckId={focus.deck} focusId={focus.deviceId} /> : <SpeakerMode />}
    </section>
  );
}

function Deck({ deckId, focusId }: { deckId: DeckId; focusId: string }) {
  const deck = data.decks[deckId];
  const devices = deck.devices;
  const engineRef = useRef<FreqEngine | null>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const focusIdx = focusIndex(deckId, focusId);
  const [tile, setTile] = useState(focusIdx);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState<LoopId>('band');
  const [receiver, setReceiver] = useState(0);

  // One engine per deck mount (StrictMode-safe: the cleanup disposes exactly the engine it created).
  useEffect(() => {
    const e = new FreqEngine(devices);
    engineRef.current = e;
    return () => {
      e.dispose();
      if (engineRef.current === e) engineRef.current = null;
    };
  }, [devices]);

  // Focus the product currently open in the PDP.
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    if (e.playing) e.jumpTo(focusIdx);
    else e.seek(jumpPosition(focusIdx, 0));
    setTile(focusIdx);
  }, [focusIdx]);

  // Frame loop: playhead (transform only), tile switch, bass-linked aura.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let aura = 0;
    const frame = () => {
      const e = engineRef.current;
      if (e) {
        const t = e.sync();
        setTile((prev) => (prev === t ? prev : t));
        const x = (e.position / TILE_SEC) * TILE_PITCH;
        if (playheadRef.current) playheadRef.current.style.transform = `translate3d(calc(100cqw * ${(x / 960).toFixed(5)}), 0, 0)`;
        const target = reduce ? 0 : e.lowEnergy();
        aura += (target - aura) * (target > aura ? 0.5 : 0.12);
        rootRef.current?.style.setProperty('--aura', aura.toFixed(3));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pause = useCallback(() => {
    const e = engineRef.current;
    if (e?.playing) void e.pause();
    setPlaying(false);
  }, []);

  const ensurePlaying = useCallback(() => {
    const e = engineRef.current;
    if (e && !e.playing) {
      pauseFieldVideo();
      void e.play();
      setPlaying(true);
    }
  }, []);

  const toggle = useCallback(() => {
    if (engineRef.current?.playing) pause();
    else ensurePlaying();
  }, [pause, ensurePlaying]);

  const jump = useCallback(
    (k: number) => {
      engineRef.current?.jumpTo(k);
      ensurePlaying();
    },
    [ensurePlaying],
  );

  // Never let the deck and the YouTube field recording play over each other.
  useEffect(() => {
    const isVideo = (el: Element | null) =>
      el instanceof HTMLIFrameElement && el.getAttribute('data-testid') === 'binaural-youtube-iframe';
    let timer = 0;
    const onBlur = () => {
      timer = window.setTimeout(() => {
        if (isVideo(document.activeElement)) pause();
      }, 0);
    };
    window.addEventListener('blur', onBlur);
    const host = document.querySelector('[data-testid="binaural-video-section"]');
    const mo = new MutationObserver(() => {
      const frame = host?.querySelector('iframe');
      if (frame && /[?&]autoplay=1/.test(frame.src)) pause();
    });
    if (host) mo.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    return () => {
      window.removeEventListener('blur', onBlur);
      window.clearTimeout(timer);
      mo.disconnect();
    };
  }, [pause]);

  const device = devices[tile];

  const controls = (
    <div className="fq-controls">
      <div className="fq-seg" role="radiogroup" aria-label="음원">
        <span className="fq-ctl-label">음원</span>
        {LOOPS.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={loop === l.id}
            className="fq-seg-btn"
            onClick={() => {
              engineRef.current?.setLoop(l.id);
              setLoop(l.id);
            }}
          >
            {l.label}
          </button>
        ))}
      </div>
      <label className="fq-select-wrap">
        <span className="fq-ctl-label">내 리시버 역보정</span>
        <select
          className="fq-select"
          value={receiver}
          onChange={(ev) => {
            const i = Number(ev.target.value);
            engineRef.current?.setReceiver(i);
            setReceiver(i);
          }}
        >
          {receivers.map((r, i) => (
            <option key={r.id} value={i}>
              {r.id === 'none' ? '보정 없음' : r.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  return (
    <>
      <SectionHeader
        index="02"
        label="OFFICIAL ACOUSTIC MEASUREMENT"
        title="공인 이어 시뮬레이터 실측 · ±10 dB 주파수 분석"
        description={`AutoEq에 공개된 이어 시뮬레이터 실측값을 스튜디오 중립 0 dB 기준선 위에 겹쳐 보여 줍니다. 재생하면 같은 실녹음 루프가 끊김 없이 이어지는 동안 ${TILE_SEC.toFixed(1)}초마다 다음 기기의 음색으로 넘어갑니다.`}
        aside={controls}
      />

      <div className="fq-stage mt-6" data-testid="freq-deck" ref={rootRef}>
        <div className="fq-stage-top">
          <div className="fq-device">
            <div className="fq-hero-wrap">
              <div className="fq-aura" aria-hidden="true" />
              <Silhouette id={glyphId(deckId, device.id)} className="fq-hero" />
            </div>
            <div className="fq-device-copy">
              <p className="fq-device-name" aria-live="polite" data-testid="freq-device-name">
                {device.name}
              </p>
              <p className="fq-device-tone">{device.id === 'reference' ? '스튜디오 중립 0 dB 기준 곡선' : toneSummary(device.bands)}</p>
            </div>
          </div>
          <FreqGraph db={device.db} deviceName={device.name} targetLabel={deck.target} bandAvg={device.bands} />
        </div>

        <div
          className="fq-tiles"
          role="group"
          aria-label="비교 기기"
          onKeyDown={(ev) => {
            if (ev.key === 'ArrowRight') jump((tile + 1) % TILE_COUNT);
            else if (ev.key === 'ArrowLeft') jump((tile + TILE_COUNT - 1) % TILE_COUNT);
          }}
        >
          {devices.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className="fq-tile"
              style={{ left: pct(i * TILE_PITCH), width: pct(TILE_W) }}
              data-active={i === tile}
              data-device={d.id}
              aria-pressed={i === tile}
              aria-label={`${d.name} 듣기`}
              onClick={() => jump(i)}
            >
              <Silhouette id={glyphId(deckId, d.id)} className="fq-tile-icon" />
              <span className="fq-tile-label">{d.label}</span>
            </button>
          ))}
          <div ref={playheadRef} className="fq-playhead" aria-hidden="true" />
        </div>

        <div className="fq-stage-foot">
          <button
            type="button"
            className="fq-listen"
            onClick={toggle}
            aria-pressed={playing}
            aria-label={playing ? '비교 재생 일시정지' : '비교 재생'}
            data-testid="freq-listen"
          >
            <svg viewBox="0 0 16 16" className="fq-listen-icon" aria-hidden="true">
              {playing ? (
                <path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" fill="currentColor" />
              ) : (
                <path d="M5 2.8v10.4L13.2 8z" fill="currentColor" />
              )}
            </svg>
            {playing ? '일시정지' : '비교 재생'}
          </button>
          <p className="fq-hint">{HINT}</p>
          <p className="fq-time font-mono-tech" aria-hidden="true">
            {TILE_COUNT} × {TILE_SEC.toFixed(2)} s = {TOTAL_SEC.toFixed(1)} s
          </p>
        </div>
      </div>

      <Report deck={deck} />
    </>
  );
}

function Report({ deck }: { deck: FreqDeck }) {
  const [open, setOpen] = useState(false);
  const real = deck.devices.filter((d) => d.id !== 'reference');
  return (
    <div className="fq-report mt-4" data-testid="freq-report">
      <button type="button" className="fq-report-head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>측정 조건 · 상세 제원</span>
        <svg viewBox="0 0 20 20" className="fq-chevron" aria-hidden="true">
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="fq-report-body" data-open={open} inert={!open}>
        <div className="fq-report-inner">
          <h3 className="fq-h3">① 계측 조건</h3>
          <dl className="fq-facts">
            <div><dt>기준 타깃</dt><dd>{deck.target}</dd></div>
            <div><dt>계측 장비</dt><dd>{deck.rig}</dd></div>
            <div>
              <dt>음압 매칭</dt>
              <dd>
                {data.anchorHz[0]} Hz–{data.anchorHz[1] / 1000} kHz 중역 평균을 0 dB로 고정. 기기별 음량 재조정 없이 공통 여유 {formatDb(data.masterHeadroomDb)}만 적용
              </dd>
            </div>
            <div><dt>필터</dt><dd>{data.sampleRate / 1000} kHz · {data.taps}-tap 선형위상 FIR (1/12 옥타브) · 그래프 1/6 옥타브</dd></div>
            <div>
              <dt>음원</dt>
              <dd>
                <a href={data.loopSource.page} target="_blank" rel="noopener noreferrer" className="fq-link">
                  {data.loopSource.title}
                  <IconArrowUpRight size={12} />
                </a>{' '}
                · {data.loopSource.license} · {TILE_SEC.toFixed(2)} s 심리스 루프 · {data.loudnessTargetLufs.toFixed(1)} LUFS
              </dd>
            </div>
          </dl>

          <h3 className="fq-h3">② 6대 주파수 대역 평균 (dB)</h3>
          <div className="fq-scroll">
            <table className="fq-table fq-num">
              <thead>
                <tr>
                  <th scope="col">기기</th>
                  {bands.map((b) => (
                    <th key={b.id} scope="col">
                      {b.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {real.map((d) => (
                  <tr key={d.id}>
                    <th scope="row">{d.name}</th>
                    {bands.map((b) => {
                      const v = d.bands[b.id];
                      return (
                        <td key={b.id} data-tone={dbTone(v)}>
                          {formatDb(v).replace(' dB', '')}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="fq-h3">③ 하우징 · 무게 · 드라이버</h3>
          <div className="fq-scroll">
            <table className="fq-table">
              <thead>
                <tr><th scope="col">기기</th><th scope="col">하우징</th><th scope="col">무게</th><th scope="col">드라이버</th></tr>
              </thead>
              <tbody>
                {real.map((d) => (
                  <tr key={d.id}><th scope="row">{d.name}</th><td>{d.housing}</td><td className="tabular-nums">{d.weight}</td><td>{d.driver}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fq-foot">
            출처 · AutoEq (MIT, jaakkopasanen/AutoEq) 원시 측정값. 대역 평균은 스무딩 전 값이며, ±10 dB를 넘는 구간은 그래프 가장자리에 고정해 그립니다. 무게·드라이버는 제조사 공개 제원 기준입니다.
          </p>
        </div>
      </div>
    </div>
  );
}

function SpeakerMode() {
  const [lo, hi] = STANMORE_SPEC.rangeHz;
  return (
    <>
      <SectionHeader
        index="02"
        label="OFFICIAL ACOUSTIC MEASUREMENT"
        title="공간 청취 제원 · 주파수 재생 대역"
        description="블루투스 스피커는 공개 라이선스로 배포된 무향실 실측 곡선이 없어, 같은 ±10 dB 틀 위에 제조사 공식 재생 대역과 물리 제원만 표시합니다. 실제 방 안의 울림은 위 룸 스테레오 실수음 영상으로 확인할 수 있습니다."
      />
      <div className="fq-stage mt-6" data-testid="freq-speaker">
        <div className="fq-stage-top">
          <div className="fq-device">
            <div className="fq-hero-wrap">
              <Silhouette id="stanmore" className="fq-hero" />
            </div>
            <div className="fq-device-copy">
              <p className="fq-device-name">{STANMORE_SPEC.name}</p>
              <p className="fq-device-tone">공식 재생 대역 {lo} Hz – {hi / 1000} kHz</p>
            </div>
          </div>
          <RangeOnlyGraph rangeHz={STANMORE_SPEC.rangeHz} label={`공식 재생 대역 ${lo} Hz – ${hi / 1000} kHz`} />
        </div>
        <div className="fq-stage-foot">
          <p className="fq-hint">제조사 공식 제원 기준 · 스튜디오 중립 0 dB 틀 위 재생 대역 표기</p>
        </div>
      </div>
      <div className="fq-report mt-4" data-testid="freq-report">
        <div className="fq-report-inner fq-report-static">
          <h3 className="fq-h3">공식 물리 제원</h3>
          <dl className="fq-facts">
            {STANMORE_SPEC.rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd className="tabular-nums">{v}</dd></div>
            ))}
          </dl>
          <p className="fq-foot">
            출처 ·{' '}
            <a href={STANMORE_SPEC.sourceUrl} target="_blank" rel="noopener noreferrer" className="fq-link">
              Marshall 공식 제품 페이지
              <IconArrowUpRight size={12} />
            </a>
            . 무향실 ±10 dB 실측 곡선은 검수센터 계측 데이터가 확보되면 헤드폰·이어폰과 같은 틀로 추가합니다.
          </p>
        </div>
      </div>
    </>
  );
}
