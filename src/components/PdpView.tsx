import { formatKrw } from '../data/catalog';
import type { SkuItem } from '../types/sonic';
import { FreqDeckSection } from '../freq/FreqDeckSection';
import { BinauralVideoSection } from './BinauralVideoSection';
import { IconArrowUpRight } from './Icons';

interface PdpViewProps {
  sku: SkuItem;
}

export function PdpView({ sku }: PdpViewProps) {
  return (
    <main className="mx-auto w-full max-w-[1280px] bg-white px-4 sm:px-6 lg:px-10 pt-8 pb-24">
      {/* Top Product Hero: Left clean #F4F4F4 Studio Photo + Right clean KREAM Info & Single CTA */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-16">
        {/* Left: Clean Product Image (Zero badges, zero captions) */}
        <div className="w-full lg:w-[680px] lg:shrink-0">
          <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#F4F4F4]">
            <img
              src={sku.imagePath}
              alt={sku.koName}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </div>

        {/* Right: Clean Sticky Product Info (Zero extra boxes/buttons) */}
        <aside className="w-full lg:flex-1 lg:sticky lg:top-[84px]">
          <div className="text-[14px] font-bold tracking-[-0.01em] text-[#222222] underline underline-offset-4 decoration-black/25">
            {sku.brand}
          </div>

          <h1 className="mt-3 text-[20px] sm:text-[22px] font-semibold leading-[1.35] tracking-[-0.025em] text-[#222222]">
            {sku.koName}
          </h1>
          <p className="mt-1.5 text-[14px] leading-[1.45] text-[#666666]">
            {sku.enName}
          </p>

          <div className="mt-7">
            <div className="text-[12px] text-[#666666]">발매가</div>
            <div className="mt-1 text-[26px] font-bold tracking-[-0.025em] text-[#222222] tabular-nums">
              {formatKrw(sku.releasePrice)}
            </div>
          </div>

          {/* Single Primary Outbound CTA */}
          <a
            href={sku.kreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="kream-outbound-cta"
            className="mt-6 flex h-[52px] w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#EF6253] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#DC5142]"
          >
            <span>KREAM 매물 보기</span>
            <IconArrowUpRight size={16} />
          </a>

          {/* 4 Basic Metadata Items */}
          <dl
            className="mt-8 grid grid-cols-2 gap-y-5 gap-x-6 pt-6 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <div>
              <dt className="text-[12px] text-[#666666]">모델번호</dt>
              <dd className="mt-1 font-mono-tech text-[14px] font-medium text-[#222222]">
                {sku.modelNumber}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#666666]">발매일</dt>
              <dd className="mt-1 font-mono-tech text-[14px] font-medium text-[#222222]">
                {sku.releaseDate}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#666666]">발매가</dt>
              <dd className="mt-1 text-[14px] font-medium text-[#222222] tabular-nums">
                {formatKrw(sku.releasePrice)}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#666666]">컬러</dt>
              <dd className="mt-1 text-[14px] font-medium text-[#222222]">
                {sku.color}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* 1px Structural Divider -> Detail Area (YouTube Binaural Sound Test) */}
      <div
        id="section-detail"
        className="mt-14 pt-12 border-t"
        style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
      >
        <div className="max-w-[760px]">
          <BinauralVideoSection sku={sku} />
        </div>

        {/* AutoEq ±10 dB frequency-response deck, directly under the field recording */}
        <div className="max-w-[760px]">
          <FreqDeckSection sku={sku} />
        </div>
      </div>
    </main>
  );
}
