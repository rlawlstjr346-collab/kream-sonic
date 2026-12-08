import { useEffect, useRef, useState } from 'react';
import { SonicAudioEngine } from '../audio/SonicAudioEngine';
import { SCENES } from '../data/catalog';
import type {
  AcousticMode,
  SceneId,
  SkuProfile,
  ThreeBandSnapshot,
} from '../types/sonic';
import {
  IconClose,
  IconCoffee,
  IconHeadphones,
  IconInfo,
  IconMusic,
  IconPlane,
  IconPlay,
  IconStop,
  IconTrain,
  IconVolume,
} from './Icons';

interface SonicAcousticLabProps {
  sku: SkuProfile;
  sceneId: SceneId;
  onChangeScene: (sceneId: SceneId) => void;
  compactEmbed?: boolean;
}

const MODE_OPTIONS: Array<{
  id: AcousticMode;
  title: string;
  sub: string;
  shortCode: string;
}> = [
  { id: 'anc_off', title: 'ANC OFF', sub: '패시브 밀폐 기준', shortCode: 'PASSIVE' },
  { id: 'anc_on', title: 'ANC ON', sub: '노이즈 캔슬링', shortCode: 'ACTIVE' },
  { id: 'transparency', title: '주변음 허용', sub: 'Transparency', shortCode: 'AMBIENT' },
];

const SCENE_ICONS: Record<SceneId, typeof IconTrain> = {
  subway: IconTrain,
  cafe: IconCoffee,
  cabin: IconPlane,
  music: IconMusic,
};

const BAND_META = [
  { key: 'low' as const, label: 'LOW', range: '20–250 Hz', hint: '엔진 · 열차 저역 진동' },
  { key: 'mid' as const, label: 'MID', range: '250–2 kHz', hint: '카페 대화 · 실내 소음' },
  { key: 'high' as const, label: 'HIGH', range: '2 kHz+', hint: '식기 · 마찰 · 고역 치찰' },
];

const INITIAL_SNAPSHOT: ThreeBandSnapshot = {
  low: { activeLevel: 0.08, ghostLevel: 0.08, deltaDb: 0 },
  mid: { activeLevel: 0.08, ghostLevel: 0.08, deltaDb: 0 },
  high: { activeLevel: 0.08, ghostLevel: 0.08, deltaDb: 0 },
  isPlaying: false,
  loopProgress: 0,
};

export function SonicAcousticLab({
  sku,
  sceneId,
  onChangeScene,
  compactEmbed = false,
}: SonicAcousticLabProps) {
  const engineRef = useRef<SonicAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);

  const [mode, setMode] = useState<AcousticMode>('anc_off');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.85);
  const [showCriteria, setShowCriteria] = useState(false);
  const [snapshot, setSnapshot] = useState<ThreeBandSnapshot>(INITIAL_SNAPSHOT);

  // Create engine once
  useEffect(() => {
    const engine = new SonicAudioEngine();
    engineRef.current = engine;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Priority-load active (sku, scene) trio; if playing, transition seamlessly to new pair
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    let cancelled = false;

    const syncSource = async () => {
      setErrorMsg(null);
      if (engine.getIsPlaying()) {
        setIsLoading(true);
        try {
          await engine.play(sku.id, sceneId, mode);
          if (!cancelled) setIsPlaying(true);
        } catch (err) {
          if (!cancelled) {
            setErrorMsg(err instanceof Error ? err.message : '오디오 로드에 실패했습니다.');
            setIsPlaying(false);
          }
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      } else {
        // Silent priority prefetch for current (sku, scene) only
        engine.preload(sku.id, sceneId).catch(() => {
          // Ignore prefetch errors until explicit play
        });
      }
    };

    void syncSource();
    return () => {
      cancelled = true;
    };
    // mode intentionally excluded here: mode switches use 0ms equal-power crossfade without reload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sku.id, sceneId]);

  // 60fps AnalyserNode visualizer loop while playing
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setSnapshot(INITIAL_SNAPSHOT);
      return;
    }

    const tick = () => {
      if (engineRef.current) {
        setSnapshot(engineRef.current.readBandSnapshot());
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying]);

  const handleTogglePlay = async () => {
    const engine = engineRef.current;
    if (!engine) return;

    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      await engine.play(sku.id, sceneId, mode);
      setIsPlaying(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '오디오 재생을 시작할 수 없습니다.');
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectMode = async (nextMode: AcousticMode) => {
    setMode(nextMode);
    const engine = engineRef.current;
    if (!engine) return;

    if (isPlaying) {
      // 0ms rewind, 20ms cos/sin equal-power crossfade
      engine.setMode(nextMode);
    } else {
      // Instant frictionless start on mode tap
      setErrorMsg(null);
      setIsLoading(true);
      try {
        await engine.play(sku.id, sceneId, nextMode);
        setIsPlaying(true);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : '오디오 재생을 시작할 수 없습니다.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    engineRef.current?.setVolume(nextVol);
  };

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const isPreviewRef = sku.dataTier === 'SHOWROOM_PREVIEW_REFERENCE';

  // Compute static reference relative delta vs ANC OFF for idle display (scoreless)
  const staticBandDelta = (bandKey: 'low' | 'mid' | 'high') => {
    const offVal = sku.attenuationDb.anc_off[bandKey];
    const curVal = sku.attenuationDb[mode][bandKey];
    return curVal - offVal;
  };

  const formatSignedDb = (val: number) => {
    if (Math.abs(val) < 0.15) return '0.0 dB';
    return `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
  };

  return (
    <section
      aria-label="BINAURAL ACOUSTIC LAB"
      data-testid="sonic-acoustic-lab"
      className={[
        'relative rounded-xl border bg-white text-[#222222]',
        compactEmbed ? 'p-4 sm:p-5' : 'p-5 sm:p-6',
      ].join(' ')}
      style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
        <div className="flex items-center gap-2.5">
          <span className="font-mono-tech text-[11px] font-semibold tracking-[0.07em] uppercase text-[#222222]">
            BINAURAL ACOUSTIC LAB
          </span>
          <span
            className={[
              'rounded px-2 py-0.5 font-mono-tech text-[10px] font-medium tracking-[0.02em]',
              isPreviewRef
                ? 'bg-[#FFF3F1] text-[#B83227] border border-[#EF6253]/25'
                : 'bg-[#F4F4F4] text-[#595959]',
            ].join(' ')}
          >
            {sku.dataTierLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F4] px-2.5 py-1 text-[11px] font-medium text-[#222222]">
            <IconHeadphones size={13} />
            <span>이어폰 착용 권장</span>
          </span>

          <button
            type="button"
            onClick={() => setShowCriteria((v) => !v)}
            aria-expanded={showCriteria}
            data-testid="criteria-popover-btn"
            className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-white px-2.5 py-1 text-[11px] font-medium text-[#222222] hover:bg-[#F4F4F4] transition-colors cursor-pointer"
          >
            <span>측정 기준</span>
            <IconInfo size={13} />
          </button>
        </div>
      </div>

      {/* Criteria Popover */}
      {showCriteria && (
        <div
          role="dialog"
          aria-label="측정 기준 및 FIR 파이프라인 안내"
          data-testid="criteria-popover"
          className="mt-3 rounded-lg border bg-[#FAFAFA] p-4 text-[12.5px] leading-[1.6] text-[#222222]"
          style={{ borderColor: 'rgba(0, 0, 0, 0.1)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-[13px] text-[#222222]">
                4097-tap 선형위상 FIR 사전 베이크 · HATS 직교체 규격
              </p>
              <p className="mt-1.5 text-[#595959]">
                {sku.dataDisclaimer}
              </p>
              <ul className="mt-2.5 space-y-1 text-[12px] text-[#595959]">
                <li>
                  • <strong className="text-[#222222]">런타임 가짜 EQ 배제:</strong> 브라우저 BiquadFilter 시뮬레이션 없이, CC0/Public Domain 현장 녹음에 4097-tap 선형위상 FIR을 오프라인 컨볼루션해 위상 정렬 <code className="font-mono-tech text-[11px] text-[#222222]">.wav</code>로 탑재했습니다.
                </li>
                <li>
                  • <strong className="text-[#222222]">상용 공인 HATS 랩 직교체:</strong> 경로 규격(<code className="font-mono-tech text-[11px] text-[#222222]">/audio/hats/&#123;sku&#125;/&#123;scene&#125;/&#123;mode&#125;.wav</code>)이 동일해 Brüel &amp; Kjær 5128 등 실녹음 파일로 코드 수정 없이 1:1 교체됩니다.
                </li>
                <li>
                  • <strong className="text-[#222222]">브랜드 우열·총점 배제:</strong> 모델 간 순위나 점수 없이 동일 모델의 <code className="font-mono-tech text-[11px] text-[#222222]">ANC OFF</code> 패시브 기준선 대비 상대 잔류 소음만 시각화합니다.
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setShowCriteria(false)}
              aria-label="측정 기준 닫기"
              className="shrink-0 rounded p-1 text-[#666666] hover:bg-black/5 hover:text-[#222222] cursor-pointer"
            >
              <IconClose size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Scene Tabs (4 Real Field/Music Scenes) */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-[0.04em] uppercase text-[#666666]">
            01 · 환경 시나리오 선택
          </span>
          <span className="text-[11px] text-[#666666] truncate max-w-[65%] text-right">
            {activeScene.caption}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="청감 환경 선택"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
        >
          {SCENES.map((sc) => {
            const Icon = SCENE_ICONS[sc.id];
            const active = sc.id === sceneId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-scene-tab={sc.id}
                onClick={() => onChangeScene(sc.id)}
                className={[
                  'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-[12.5px] font-medium transition-colors cursor-pointer border',
                  active
                    ? 'bg-[#222222] text-white border-[#222222]'
                    : 'bg-[#F4F4F4] text-[#222222] border-transparent hover:border-black/15',
                ].join(' ')}
              >
                <Icon size={14} />
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Teenage Engineering Tactile 3-Mode Deck */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-[0.04em] uppercase text-[#666666]">
            02 · 3단 어쿠스틱 모드 전환 (20ms 등전력 크로스페이드)
          </span>
          <span className="font-mono-tech text-[10px] text-[#666666]">
            {isPlaying ? 'SYNC LOOP · 0ms REWIND' : 'READY · 44.1kHz PCM'}
          </span>
        </div>

        <div className="te-chassis rounded-xl p-2">
          <div
            role="radiogroup"
            aria-label="노이즈 제어 모드"
            className="grid grid-cols-3 gap-2"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = opt.id === mode;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-mode-btn={opt.id}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => void handleSelectMode(opt.id)}
                  className="te-keycap rounded-lg px-2.5 py-3 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#222222]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-tech text-[10px] tracking-[0.06em] opacity-70">
                      {opt.shortCode}
                    </span>
                    <span
                      className="h-2 w-2 rounded-full transition-colors"
                      style={{
                        backgroundColor: active
                          ? '#EF6253'
                          : 'rgba(0, 0, 0, 0.14)',
                      }}
                    />
                  </div>
                  <div className="mt-1.5 text-[13px] sm:text-[13.5px] font-semibold tracking-[-0.02em] leading-tight">
                    {opt.title}
                  </div>
                  <div
                    className={[
                      'mt-0.5 text-[11px] leading-tight',
                      active ? 'text-white/75' : 'text-[#666666]',
                    ].join(' ')}
                  >
                    {opt.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Transport + Volume Bar */}
      <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 rounded-lg bg-[#F4F4F4] px-3.5 py-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            disabled={isLoading}
            data-testid="play-toggle-btn"
            className={[
              'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-[13px] font-semibold transition-colors cursor-pointer',
              isPlaying
                ? 'bg-[#222222] text-white hover:bg-[#383838]'
                : 'bg-[#EF6253] text-white hover:bg-[#DC5142]',
            ].join(' ')}
          >
            {isPlaying ? <IconStop size={14} /> : <IconPlay size={14} />}
            <span>{isLoading ? '로딩...' : isPlaying ? '정지' : '실시간 청감'}</span>
          </button>

          {/* Loop progress bar */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#666666] mb-1">
              <span className="truncate font-medium text-[#222222]">
                {sku.shortName} · {activeScene.label}
              </span>
              <span className="font-mono-tech text-[10px] shrink-0 whitespace-nowrap">
                {isPlaying ? `${(snapshot.loopProgress * 6.5).toFixed(1)}s / 6.5s` : '6.5s LOOP'}
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full w-full origin-left bg-[#222222]"
                style={{
                  transform: `scaleX(${isPlaying ? Math.max(0.02, snapshot.loopProgress) : 0})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Volume */}
        <label className="flex items-center justify-end gap-2 text-[#595959] shrink-0 border-t border-black/6 pt-2 sm:border-t-0 sm:pt-0">
          <IconVolume size={15} />
          <span className="text-[11px] sm:sr-only">볼륨</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="w-24 sm:w-20 accent-[#222222] cursor-pointer"
          />
        </label>
      </div>

      {errorMsg && (
        <p role="alert" className="mt-2 text-[12px] text-[#B83227]">
          {errorMsg}
        </p>
      )}

      {/* Scoreless Real-Time 3-Band Residual Energy Visualizer (Ghost Baseline vs Active) */}
      <div
        className="mt-4 rounded-xl border bg-[#FAFAFA] p-4"
        style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[12px] font-semibold text-[#222222]">
              대역별 잔류 소음 에너지 (무점수 · ANC OFF 기준선 대비)
            </p>
            <p className="text-[11px] text-[#666666] mt-0.5">
              {sku.acousticSummary[mode]}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#595959]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#D4D4D4] border border-black/15" />
              ANC OFF 기준선
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: mode === 'anc_on' ? '#EF6253' : '#222222' }}
              />
              현재 잔류 에너지
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3" data-testid="three-band-meter">
          {BAND_META.map((band) => {
            const live = snapshot[band.key];
            const refDelta = staticBandDelta(band.key);
            // When idle, preview static relative geometry cleanly; when playing, drive 100% from live AnalyserNode!
            const idleGhost = 0.68;
            const idleActive =
              mode === 'anc_off'
                ? idleGhost
                : Math.max(0.14, Math.min(0.95, idleGhost + refDelta * 0.024));
            const ghostScale = isPlaying ? live.ghostLevel : idleGhost;
            const activeScale = isPlaying ? live.activeLevel : idleActive;
            const shownDelta = isPlaying ? live.deltaDb : refDelta;

            return (
              <div
                key={band.key}
                data-band={band.key}
                className="rounded-lg border bg-white p-3"
                style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1">
                  <span className="font-mono-tech text-[11px] font-semibold text-[#222222]">
                    {band.label}
                  </span>
                  <span
                    data-band-delta={band.key}
                    className={[
                      'font-mono-tech text-[11.5px] sm:text-[12px] font-semibold tabular-nums whitespace-nowrap',
                      shownDelta <= -2
                        ? 'text-[#EF6253]'
                        : shownDelta >= 2
                          ? 'text-[#222222]'
                          : 'text-[#666666]',
                    ].join(' ')}
                  >
                    {formatSignedDb(shownDelta)}
                  </span>
                </div>
                <div className="text-[10.5px] font-mono-tech text-[#666666]">
                  {band.range}
                </div>

                {/* Vertical bar stage with Ghost Baseline + Active Bar */}
                <div className="relative mt-2.5 h-24 w-full overflow-hidden rounded-md bg-[#F4F4F4] flex items-end justify-center gap-2 px-3 pt-2">
                  {/* Horizontal reference gridlines */}
                  <div className="pointer-events-none absolute inset-x-0 top-1/3 border-t border-dashed border-black/8" />
                  <div className="pointer-events-none absolute inset-x-0 top-2/3 border-t border-dashed border-black/8" />

                  {/* Ghost Baseline (ANC OFF) */}
                  <div className="relative h-full w-6 flex items-end">
                    <div
                      data-ghost-bar={band.key}
                      className="spectrum-bar-fill w-full h-full rounded-t bg-[#D4D4D4] border-t-2 border-[#8C8C8C]"
                      style={{ transform: `scaleY(${ghostScale.toFixed(3)})` }}
                    />
                  </div>

                  {/* Active Mode Residual Energy */}
                  <div className="relative h-full w-6 flex items-end">
                    <div
                      data-active-bar={band.key}
                      className="spectrum-bar-fill w-full h-full rounded-t"
                      style={{
                        backgroundColor: mode === 'anc_on' ? '#EF6253' : '#222222',
                        transform: `scaleY(${activeScale.toFixed(3)})`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#666666]">
                  <span className="truncate">{band.hint}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mandatory 1-line Playback Device Disclaimer */}
      <p className="mt-3.5 text-[11.5px] leading-[1.5] text-[#666666]">
        면책 고지 · 본 청감은 동일 모델의 <span className="font-mono-tech text-[#222222]">ANC OFF</span> 패시브 기준선 대비 상대 감쇄 경향 확인용이며, 사용자의 재생 기기·착용 밀폐도(안경 테 두께 등)에 따라 실제 체감과 다를 수 있습니다.
      </p>
    </section>
  );
}
