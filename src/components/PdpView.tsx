import { formatKrw } from '../data/catalog';
import type { SkuItem } from '../types/sonic';
import { useState } from 'react';
import { AcousticPersonal, AcousticSpeaker, RivalPicker } from '../compare/AcousticSection';
import { AnchorTabs } from '../compare/AnchorTabs';
import { CompareSheet } from '../compare/CompareSheet';
import { SourcesDetails } from '../compare/SourcesDetails';
import { SpecSection } from '../compare/SpecSection';
import '../compare/compare.css';
import { RIVALS, SKU_SPEC, SPECS } from '../compare/specs';
import { BinauralVideoSection } from './BinauralVideoSection';
import { SelfRecordingSlot } from './SelfRecordingSlot';
import { IconArrowUpRight } from './Icons';
import { SectionHeader } from './SectionHeader';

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
            className="mt-8 grid grid-cols-2 gap-y-5 gap-x-6 pt-6 border-t border-[#EBEBEB]"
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

      <AnchorTabs />

      {/* Keyed by SKU so the competitor selection resets to that product's default rival. */}
      <CompareModule key={sku.id} sku={sku} />
    </main>
  );
}

function CompareModule({ sku }: PdpViewProps) {
  const specId = SKU_SPEC[sku.id];
  const spec = SPECS[specId];
  const rivals = RIVALS[specId];
  const [rivalId, setRivalId] = useState(rivals[0]);
  const isSpeaker = spec.kind === 'speaker';

  return (
    <div className="cx-module">
      <section id="sec-spec" className="cx-section" aria-labelledby="sec-spec-title">
        <SectionHeader
          id="sec-spec-title"
          index="01"
          label="BUY-CRITICAL SPECS"
          title="핵심 제원 · 궁합"
          description="결제 전에 가장 먼저 따지는 여섯 가지를 제조사 공식 사양서 수치로만 정리했습니다. 공식 문서에 없는 값은 추정하지 않고 비워 둡니다."
        />
        <SpecSection spec={spec} />
      </section>

      <section id="sec-acoustic" className="cx-section" aria-labelledby="sec-acoustic-title">
        <SectionHeader
          id="sec-acoustic-title"
          index="02"
          label={isSpeaker ? 'OFFICIAL RANGE & CLASS' : 'MEASURED FREQUENCY RESPONSE'}
          title="실측 음향 · 차음 분석"
          description={
            isSpeaker
              ? '같은 라인업 체급 비교군과 공식 재생 대역·출력·음압을 저음 · 중음 · 고음 3구간 틀 위에서 비교합니다.'
              : '공인 이어 시뮬레이터(B&K 5128)로 같은 조건에서 측정한 주파수 응답을 스튜디오 중립 0 dB 기준선 위에 겹쳐 봅니다. 곡선 위에 커서를 올리면 그 주파수의 두 매물 dB와 격차가 함께 표시됩니다.'
          }
          aside={<RivalPicker ids={rivals} value={rivalId} onChange={setRivalId} />}
        />
        {isSpeaker ? <AcousticSpeaker curId={specId} rivalId={rivalId} /> : <AcousticPersonal curId={specId} rivalId={rivalId} />}
      </section>

      <section id="sec-compare" className="cx-section" aria-labelledby="sec-compare-title">
        <SectionHeader
          id="sec-compare-title"
          index="03"
          label="HEAD-TO-HEAD SHEET"
          title="경쟁 매물 1:1 비교"
          description="위에서 고른 비교 매물과 바로 맞대어 봅니다. 실거래 시세는 KREAM 매물 화면에서 실시간으로 확인하세요."
        />
        <CompareSheet curId={specId} rivalId={rivalId} />
      </section>

      <section id="sec-field" className="cx-section" aria-label="실환경 수음 체감">
        <BinauralVideoSection sku={sku} />
        <SelfRecordingSlot skuId={sku.id} />
        <SourcesDetails specIds={[specId, ...rivals]} measured={!isSpeaker} />
      </section>
    </div>
  );
}
