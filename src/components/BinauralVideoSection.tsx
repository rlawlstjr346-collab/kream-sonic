import { useEffect, useState } from 'react';
import { buildYoutubeEmbedUrl } from '../data/catalog';
import type { AudioCategory, SkuItem } from '../types/sonic';
import { IconArrowUpRight } from './Icons';
import { SectionHeader } from './SectionHeader';

interface BinauralVideoSectionProps {
  sku: SkuItem;
}

const SECTION_COPY: Record<AudioCategory, { heading: string; description: string; method: string; focus: string }> = {
  headphone: {
    heading: '바이노럴 마이크 수음 · 실환경 체감',
    description: '이어폰이나 헤드폰을 착용하고 재생하면 실제 현장에서 바이노럴 마이크로 수음된 노이즈캔슬링 차음 변화를 그대로 들을 수 있습니다.',
    method: '바이노럴 마이크',
    focus: '노이즈캔슬링 차음 변화',
  },
  earphone: {
    heading: '바이노럴 마이크 수음 · 실환경 체감',
    description: '이어폰이나 헤드폰을 착용하고 재생하면 실측 커플러·바이노럴 마이크로 수음된 노이즈캔슬링, 주변소리, 원음 재생 변화를 들을 수 있습니다.',
    method: '실측 커플러 · 바이노럴 마이크',
    focus: '노이즈캔슬링 · 주변소리 · 원음 재생',
  },
  speaker: {
    heading: '룸 스테레오 실수음 · 실환경 체감',
    description: '이어폰이나 헤드폰을 착용하고 재생하면 반무향 룸에서 스테레오 페어 마이크로 수음된 저음 양감과 공간 울림을 들을 수 있습니다.',
    method: '스테레오 페어 마이크 · 반무향 룸',
    focus: '저음 양감 · 공간 울림',
  },
};

export function BinauralVideoSection({ sku }: BinauralVideoSectionProps) {
  const [activeStart, setActiveStart] = useState<number>(sku.video.defaultStart);
  const [autoplay, setAutoplay] = useState(false);

  // Jump directly to each model's verified field sound test start point when switching SKU
  useEffect(() => {
    setActiveStart(sku.video.defaultStart);
    setAutoplay(false);
  }, [sku.id, sku.video.defaultStart]);

  const embedSrc = buildYoutubeEmbedUrl(sku.video.videoId, activeStart, autoplay);
  const copy = SECTION_COPY[sku.category];

  return (
    <section aria-label={copy.heading} data-testid="binaural-video-section" className="w-full">
      <SectionHeader index="01" label="FIELD BINAURAL RECORDING" title={copy.heading} description={copy.description} />

      <div className="mt-6 grid gap-6 rounded-[14px] border border-[#EBEBEB] bg-[#F4F4F4] p-4 lg:grid-cols-[1.65fr_1fr] lg:p-6">
        {/* 16:9 official YouTube embed, starting directly at the verified test second */}
        <div className="relative aspect-video w-full self-start overflow-hidden rounded-[10px] bg-[#111111]">
          <iframe
            key={`${sku.video.videoId}-${activeStart}-${autoplay ? 'play' : 'init'}`}
            src={embedSrc}
            title={`${sku.shortName} 실수음 사운드 테스트 — ${sku.video.channel}`}
            data-testid="binaural-youtube-iframe"
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>

        <div className="flex min-w-0 flex-col">
          <dl className="grid gap-y-2.5 text-[13px] leading-[1.5]">
            <div className="grid grid-cols-[5.5em_1fr] gap-3">
              <dt className="text-[rgba(34,34,34,0.55)]">수음 방식</dt>
              <dd className="font-medium text-[#222222]">{copy.method}</dd>
            </div>
            <div className="grid grid-cols-[5.5em_1fr] gap-3">
              <dt className="text-[rgba(34,34,34,0.55)]">비교 항목</dt>
              <dd className="font-medium text-[#222222]">{copy.focus}</dd>
            </div>
            <div className="grid grid-cols-[5.5em_1fr] gap-3">
              <dt className="text-[rgba(34,34,34,0.55)]">수음 채널</dt>
              <dd className="font-medium text-[#222222]">{sku.video.channel}</dd>
            </div>
          </dl>

          {/* Verified field sound chapters as a vertical track list */}
          <p className="mt-5 border-t border-[#EBEBEB] pt-4 text-[11px] font-semibold tracking-[0.08em] text-[rgba(34,34,34,0.55)]">
            검증 구간 바로 듣기
          </p>
          <ol className="mt-2.5 grid gap-2" aria-label="사운드 테스트 구간 바로 이동">
            {sku.video.chapters.map((ch, i) => {
              const isCurrent = activeStart === ch.seconds;
              return (
                <li key={`${sku.id}-${ch.seconds}`}>
                  <button
                    type="button"
                    aria-pressed={isCurrent}
                    data-timestamp-sec={ch.seconds}
                    onClick={() => {
                      setActiveStart(ch.seconds);
                      setAutoplay(true);
                    }}
                    className={[
                      'sonic-press flex h-[46px] w-full cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 text-left text-[13px] transition-colors duration-200',
                      isCurrent
                        ? 'border-[#222222] bg-[#222222] text-white'
                        : 'border-[#EBEBEB] bg-white text-[#222222] hover:border-[#222222]/40',
                    ].join(' ')}
                  >
                    <span className={`font-mono-tech text-[11px] tabular-nums ${isCurrent ? 'text-white/60' : 'text-[rgba(34,34,34,0.55)]'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{ch.label}</span>
                    <span className={`font-mono-tech text-[12px] tabular-nums ${isCurrent ? 'text-white/80' : 'text-[rgba(34,34,34,0.55)]'}`}>
                      {ch.timeLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Source credit */}
          <div className="mt-auto flex items-start justify-between gap-3 pt-5 text-[12px] leading-[1.5] text-[rgba(34,34,34,0.55)]">
            <p className="min-w-0">
              출처 · <span className="font-medium text-[#222222]">{sku.video.channel}</span> — {sku.video.title}
            </p>
            <a
              href={`${sku.video.watchUrl}&t=${activeStart}s`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-0.5 text-[#222222] underline underline-offset-2"
            >
              <span>YouTube</span>
              <IconArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
