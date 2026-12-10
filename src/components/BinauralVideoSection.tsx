import { useEffect, useState } from 'react';
import { buildYoutubeEmbedUrl } from '../data/catalog';
import type { AudioCategory, SkuItem } from '../types/sonic';
import { IconArrowUpRight } from './Icons';

interface BinauralVideoSectionProps {
  sku: SkuItem;
}

const SECTION_COPY: Record<AudioCategory, { heading: string; description: string }> = {
  headphone: {
    heading: '바이노럴 마이크 수음 · 사운드 테스트',
    description:
      '이어폰이나 헤드폰을 착용하고 재생하면 실제 지하철 현장에서 바이노럴 마이크로 수음된 노이즈캔슬링 차음 변화를 바로 들을 수 있습니다.',
  },
  earphone: {
    heading: '바이노럴 마이크 수음 · 사운드 테스트',
    description:
      '이어폰이나 헤드폰을 착용하고 재생하면 실측 커플러·바이노럴 마이크로 수음된 환경음 노이즈캔슬링, 주변소리, 원음 재생 변화를 바로 들을 수 있습니다.',
  },
  speaker: {
    heading: '룸 스테레오 실수음 · 공간 사운드 테스트',
    description:
      '이어폰이나 헤드폰을 착용하고 재생하면 반무향 룸 환경에서 스테레오 페어 마이크로 수음된 실제 저음 양감과 공간 울림을 바로 들을 수 있습니다.',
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
    <section
      aria-label={copy.heading}
      data-testid="binaural-video-section"
      className="w-full"
    >
      <h2 className="text-[20px] font-bold tracking-[-0.025em] text-[#222222]">
        {copy.heading}
      </h2>
      <p className="mt-2 text-[14.5px] leading-[1.6] text-[#595959]">
        {copy.description}
      </p>

      {/* Clean 16:9 Responsive Official YouTube Embed (Starts directly at verified test second) */}
      <div className="mt-5 relative w-full aspect-video overflow-hidden rounded-xl bg-[#111111]">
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

      {/* Verified Field Sound Chapter Chips (No 0:00 intro, no mic filler) */}
      <div
        className="mt-4 flex flex-wrap items-center gap-2"
        aria-label="사운드 테스트 구간 바로 이동"
      >
        {sku.video.chapters.map((ch) => {
          const isCurrent = activeStart === ch.seconds;
          return (
            <button
              key={`${sku.id}-${ch.seconds}`}
              type="button"
              aria-pressed={isCurrent}
              data-timestamp-sec={ch.seconds}
              onClick={() => {
                setActiveStart(ch.seconds);
                setAutoplay(true);
              }}
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-3.5 h-[34px] text-[12.5px] font-medium transition-colors cursor-pointer border',
                isCurrent
                  ? 'bg-[#222222] text-white border-[#222222]'
                  : 'bg-[#F4F4F4] text-[#222222] border-transparent hover:border-black/15',
              ].join(' ')}
            >
              <span className="font-mono-tech text-[11.5px] opacity-75">
                {ch.timeLabel}
              </span>
              <span>{ch.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subtle 1-line Channel Source Credit */}
      <div className="mt-3.5 flex items-center justify-between gap-2 text-[12px] text-[#666666]">
        <p className="truncate">
          출처 · <span className="font-medium text-[#222222]">{sku.video.channel}</span> — {sku.video.title}
        </p>
        <a
          href={`${sku.video.watchUrl}&t=${activeStart}s`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-0.5 text-[#595959] hover:text-[#222222] underline underline-offset-2"
        >
          <span>YouTube</span>
          <IconArrowUpRight size={13} />
        </a>
      </div>
    </section>
  );
}
