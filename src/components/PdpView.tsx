import { useMemo, useState } from 'react';
import { SCENES, SKUS, STYLE_REVIEWS, formatKrw } from '../data/catalog';
import type { SceneId, SkuId, SkuProfile } from '../types/sonic';
import {
  IconArrowUpRight,
  IconGlasses,
  IconHeadphones,
  IconShield,
} from './Icons';
import { SonicAcousticLab } from './SonicAcousticLab';

interface PdpViewProps {
  sku: SkuProfile;
  sceneId: SceneId;
  onChangeScene: (sceneId: SceneId) => void;
  onSelectSku: (skuId: SkuId) => void;
  onOpenNote: () => void;
}

type PdpTab = 'review' | 'detail' | 'recommend';

export function PdpView({
  sku,
  sceneId,
  onChangeScene,
  onSelectSku,
  onOpenNote,
}: PdpViewProps) {
  const [activeTab, setActiveTab] = useState<PdpTab>('detail');
  const [styleFilter, setStyleFilter] = useState<'all' | SceneId>('all');

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];

  const skuStyles = useMemo(() => {
    const allForSku = STYLE_REVIEWS.filter((r) => r.skuId === sku.id);
    if (styleFilter === 'all') {
      // Prioritize current auditioning scene first
      return [...allForSku].sort((a, b) =>
        a.sceneId === sceneId ? -1 : b.sceneId === sceneId ? 1 : 0
      );
    }
    return allForSku.filter((r) => r.sceneId === styleFilter);
  }, [sku.id, sceneId, styleFilter]);

  const otherSkus = useMemo(() => SKUS.filter((s) => s.id !== sku.id), [sku.id]);

  const jumpToSection = (tab: PdpTab, elementId: string) => {
    setActiveTab(tab);
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] bg-white">
      {/* Measured KREAM 2-column layout: Left 760px (680px inner) + Right Sticky 520px (440px inner) */}
      <div className="flex flex-col lg:flex-row lg:items-stretch">
        {/* LEFT COLUMN (760px / 680px inner) */}
        <div className="w-full lg:w-[760px] lg:shrink-0 px-4 sm:px-6 lg:px-10 pt-5 pb-16">
          {/* Neutral Acoustic Preview Notice Strip (mirrors KREAM notice-wrapper geometry) */}
          <div
            className="mb-4 flex items-center justify-between gap-2 rounded-lg border bg-[#FAFAFA] px-3.5 py-2.5 text-[12px] text-[#595959]"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <span className="truncate">
              <strong className="font-semibold text-[#222222]">SONIC. 상세 탭 청감 프리뷰</strong>{' '}
              · 비어 있던 헤드폰 상세 영역에 HATS 기반 사전 청감을 매립한 프로토타입입니다.
            </span>
            <button
              type="button"
              onClick={onOpenNote}
              className="shrink-0 font-semibold text-[#222222] underline underline-offset-2 hover:text-[#EF6253] cursor-pointer"
            >
              기획 근거
            </button>
          </div>

          {/* Product Studio Stage (680px square-proportional #F4F4F4 surface) */}
          <div className="relative overflow-hidden rounded-xl bg-[#F4F4F4] aspect-square max-h-[560px] w-full flex items-center justify-center">
            <img
              src={sku.imagePath}
              alt={`${sku.koName} 스튜디오 프리뷰`}
              className="h-full w-full object-cover"
              loading="eager"
            />
            <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#222222]/85 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              <IconHeadphones size={12} />
              <span>{sku.brand}</span>
              <span className="opacity-50">·</span>
              <span className="font-mono-tech">ID {sku.id}</span>
            </div>
            <div className="absolute bottom-3 right-3.5 rounded bg-white/85 px-2 py-0.5 text-[10px] text-[#595959] backdrop-blur-xs">
              Image: {sku.imageCredit}
            </div>
          </div>

          {/* Mobile inline buy summary (visible below lg) */}
          <div className="mt-5 lg:hidden">
            <RightBuyContent
              sku={sku}
              onJumpAcoustic={() => jumpToSection('detail', 'section-detail')}
            />
          </div>

          {/* Sticky PDP Tab Bar: 리뷰 | 상세 | 추천 (KREAM exact 45px height, 2px #222222 active rule) */}
          <div
            className="sticky top-12 z-30 mt-6 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10 bg-white/95 backdrop-blur-xs border-b"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <div className="grid grid-cols-3 h-[45px]">
              {(
                [
                  { id: 'detail' as const, label: '상세 · SONIC.', target: 'section-detail' },
                  { id: 'review' as const, label: `스타일 리뷰 ${skuStyles.length}`, target: 'section-review' },
                  { id: 'recommend' as const, label: '다른 모델 청감', target: 'section-recommend' },
                ] as const
              ).map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => jumpToSection(t.id, t.target)}
                    className={[
                      'relative flex items-center justify-center text-[14px] transition-colors cursor-pointer',
                      active ? 'font-semibold text-[#222222]' : 'font-normal text-[#666666] hover:text-[#222222]',
                    ].join(' ')}
                  >
                    <span>{t.label}</span>
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#222222]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* DETAIL SLOT (680px): Embedded SONIC. Acoustic Module */}
          <div id="section-detail" className="scroll-mt-28 pt-8">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#222222]">
                상세 정보 · 사운드 프리뷰
              </h2>
              <a
                href={`/embed?sku=${sku.id}`}
                className="font-mono-tech text-[11px] text-[#666666] hover:text-[#222222] underline underline-offset-2"
              >
                /embed 단독 위젯 ↗
              </a>
            </div>

            <SonicAcousticLab
              sku={sku}
              sceneId={sceneId}
              onChangeScene={onChangeScene}
            />
          </div>

          {/* STYLE REVIEW SECTION: Connected to active scene for eyewear & clamp verification */}
          <div
            id="section-review"
            className="scroll-mt-28 mt-10 pt-8 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#222222]">
                  KREAM STYLE 실착 · 안경 간섭 후기
                </h2>
                <p className="mt-1 text-[13px] text-[#666666]">
                  현재 청감 중인 <strong className="text-[#222222]">{activeScene.label}</strong> 환경의 실제 착용감·안경 테 밀폐 후기를 연결해 확인합니다.
                </p>
              </div>
            </div>

            {/* Scenario filter chips */}
            <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setStyleFilter('all')}
                className={[
                  'shrink-0 rounded-full px-3 h-7 text-[12px] font-medium cursor-pointer transition-colors',
                  styleFilter === 'all'
                    ? 'bg-[#222222] text-white'
                    : 'bg-[#F4F4F4] text-[#595959] hover:text-[#222222]',
                ].join(' ')}
              >
                전체 시나리오
              </button>
              {SCENES.map((sc) => {
                const active = styleFilter === sc.id;
                const isAuditioning = sc.id === sceneId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setStyleFilter(sc.id);
                      onChangeScene(sc.id);
                    }}
                    className={[
                      'shrink-0 rounded-full px-3 h-7 text-[12px] font-medium cursor-pointer transition-colors border',
                      active
                        ? 'bg-[#222222] text-white border-[#222222]'
                        : isAuditioning
                          ? 'bg-white text-[#222222] border-[#EF6253]/50'
                          : 'bg-[#F4F4F4] text-[#595959] border-transparent hover:text-[#222222]',
                    ].join(' ')}
                  >
                    {sc.styleTag}
                  </button>
                );
              })}
            </div>

            {/* Review cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {skuStyles.map((card) => {
                const linkedCurrent = card.sceneId === sceneId;
                const sceneMeta = SCENES.find((s) => s.id === card.sceneId);
                return (
                  <article
                    key={card.id}
                    className={[
                      'rounded-xl border p-4 transition-colors',
                      linkedCurrent ? 'bg-[#FAFAFA] border-black/16' : 'bg-white border-black/6',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[12px] font-semibold text-[#222222]">
                        {card.handle}
                      </span>
                      <span
                        className={[
                          'rounded-full px-2 py-0.5 text-[10.5px] font-medium',
                          linkedCurrent
                            ? 'bg-[#222222] text-white'
                            : 'bg-[#F4F4F4] text-[#595959]',
                        ].join(' ')}
                      >
                        {sceneMeta?.label}
                      </span>
                    </div>

                    <div className="mt-2 inline-flex items-center gap-1.5 rounded bg-[#F4F4F4] px-2 py-1 text-[11px] font-medium text-[#222222]">
                      <IconGlasses size={13} />
                      <span>{card.glassesFit}</span>
                    </div>

                    <p className="mt-2.5 text-[13px] leading-[1.58] text-[#222222]">
                      {card.excerpt}
                    </p>

                    <div className="mt-3 pt-2.5 border-t flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#666666]" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
                      <span>{card.clampNote}</span>
                      <span className="font-mono-tech text-[10.5px] text-[#595959]">
                        {card.tags[0]}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* RECOMMEND SECTION: Neutral cross-audition switcher (Zero rankings) */}
          <div
            id="section-recommend"
            className="scroll-mt-28 mt-10 pt-8 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <div className="mb-4">
              <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#222222]">
                함께 청감해 볼 헤드폰
              </h2>
              <p className="mt-1 text-[13px] text-[#666666]">
                순위나 점수 비교 없이 동일 환경 시나리오에서 각 모델의 감쇄 경향을 직접 전환해 들을 수 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {otherSkus.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSku(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group rounded-xl border bg-white p-3 text-left transition-colors hover:border-black/20 cursor-pointer"
                  style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
                >
                  <div className="aspect-square w-full overflow-hidden rounded-lg bg-[#F4F4F4]">
                    <img
                      src={item.imagePath}
                      alt={item.shortName}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-[#595959]">
                      {item.brand}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#666666]">
                      #{item.id}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[13.5px] font-semibold text-[#222222] truncate">
                    {item.shortName}
                  </div>
                  <div className="mt-1 text-[12px] text-[#666666] tabular-nums">
                    발매가 {formatKrw(item.releasePrice)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT STICKY COLUMN (520px / 440px inner, desktop only) */}
        <aside className="hidden lg:block w-[520px] shrink-0 px-10 pt-5 pb-16">
          <div className="sticky top-[68px]">
            <RightBuyContent
              sku={sku}
              onJumpAcoustic={() => jumpToSection('detail', 'section-detail')}
            />
          </div>
        </aside>
      </div>
    </main>
  );
}

function RightBuyContent({
  sku,
  onJumpAcoustic,
}: {
  sku: SkuProfile;
  onJumpAcoustic: () => void;
}) {
  const isBrandDirect = sku.tradeType === 'BRAND_DIRECT';
  const isPreviewRef = sku.dataTier === 'SHOWROOM_PREVIEW_REFERENCE';

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-2 text-[12px] text-[#666666]">
        <span>테크 &gt; 헤드폰/이어폰 ({sku.brand})</span>
        <span className="font-mono-tech text-[11px]">ID {sku.id}</span>
      </div>

      {/* Trade type badge */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span
          className={[
            'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold',
            isBrandDirect
              ? 'bg-[#222222] text-white'
              : isPreviewRef
                ? 'bg-[#FFF3F1] text-[#B83227] border border-[#EF6253]/25'
                : 'bg-[#F4F4F4] text-[#222222]',
          ].join(' ')}
        >
          <IconShield size={12} />
          <span>{sku.tradeTypeLabel}</span>
        </span>
        <span className="rounded bg-[#F4F4F4] px-2 py-0.5 font-mono-tech text-[10.5px] text-[#595959]">
          {sku.dataTierLabel}
        </span>
      </div>

      {/* Official Release Price (Zero fabricated live bids) */}
      <div className="mt-3.5">
        <div className="text-[12px] text-[#666666]">국내 정식 발매가</div>
        <div
          className="mt-0.5 font-bold tracking-[-0.025em] text-[#222222] tabular-nums"
          style={{ fontSize: 'var(--text-pdp-price)' }}
        >
          {formatKrw(sku.releasePrice)}
        </div>
      </div>

      {/* Official Ko / En Titles */}
      <h1 className="mt-2.5 text-[16px] font-semibold leading-[1.35] tracking-[-0.02em] text-[#222222]">
        {sku.koName}
      </h1>
      <p className="mt-1 text-[13px] leading-[1.4] text-[#666666]">
        {sku.enName}
      </p>

      {/* Primary Outbound Verified KREAM CTA (52px height, 10px radius, #EF6253) */}
      <div className="mt-5 flex flex-col gap-2">
        <a
          href={sku.kreamUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="kream-outbound-cta"
          className="flex h-[52px] w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#EF6253] px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#DC5142]"
        >
          <span>KREAM 실거래 시세 · 매물 보기</span>
          <IconArrowUpRight size={16} />
        </a>

        <button
          type="button"
          onClick={onJumpAcoustic}
          className="flex h-[44px] w-full items-center justify-center gap-1.5 rounded-[10px] border border-black/14 bg-white px-4 text-[13px] font-semibold text-[#222222] transition-colors hover:bg-[#F4F4F4] cursor-pointer"
        >
          <IconHeadphones size={15} />
          <span>상세 탭에서 SONIC. 청감 체험하기</span>
        </button>
      </div>

      {/* Verified Spec Summary Box (KREAM 1px rgba(0,0,0,0.06) card) */}
      <div
        className="mt-5 rounded-[10px] border bg-white overflow-hidden"
        style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
      >
        <div
          className="flex items-center gap-2 bg-[#FAFAFA] px-4 py-2.5 text-[12px] font-medium text-[#222222] border-b"
          style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
        >
          <IconShield size={14} />
          <span>
            {isBrandDirect
              ? '브랜드 공식 직배송 · 실존 상품 페이지 연동'
              : '실거래 시세 및 입찰은 KREAM 공식 상품 페이지에서 실시간 확인'}
          </span>
        </div>

        <dl className="grid grid-cols-2 divide-x divide-y text-[12.5px]" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
          <div className="p-3.5" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
            <dt className="text-[11px] text-[#666666]">모델번호</dt>
            <dd className="mt-1 font-mono-tech font-medium text-[#222222] truncate">
              {sku.modelNumber}
            </dd>
          </div>
          <div className="p-3.5" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
            <dt className="text-[11px] text-[#666666]">발매일 / 구분</dt>
            <dd className="mt-1 font-mono-tech font-medium text-[#222222]">
              {sku.releaseDate}
            </dd>
          </div>
          <div className="p-3.5" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
            <dt className="text-[11px] text-[#666666]">발매가</dt>
            <dd className="mt-1 font-medium text-[#222222] tabular-nums">
              {formatKrw(sku.releasePrice)}
            </dd>
          </div>
          <div className="p-3.5" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
            <dt className="text-[11px] text-[#666666]">색상</dt>
            <dd className="mt-1 font-medium text-[#222222]">{sku.color}</dd>
          </div>
        </dl>
      </div>

      {/* Reference Acoustic Snapshot (Factual, zero ranking) */}
      <div
        className="mt-4 rounded-[10px] border bg-[#FAFAFA] p-4"
        style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
      >
        <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#666666]">
          <span>HATS ATTENUATION REFERENCE</span>
          <span>ANC OFF → ON</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          {(
            [
              { label: 'LOW', off: sku.attenuationDb.anc_off.low, on: sku.attenuationDb.anc_on.low },
              { label: 'MID', off: sku.attenuationDb.anc_off.mid, on: sku.attenuationDb.anc_on.mid },
              { label: 'HIGH', off: sku.attenuationDb.anc_off.high, on: sku.attenuationDb.anc_on.high },
            ] as const
          ).map((b) => (
            <div key={b.label} className="rounded-lg bg-white p-2 border" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
              <div className="font-mono-tech text-[10px] text-[#666666]">{b.label}</div>
              <div className="mt-1 font-mono-tech text-[12px] font-semibold text-[#222222] tabular-nums">
                {b.on.toFixed(1)} dB
              </div>
              <div className="font-mono-tech text-[10px] text-[#666666] tabular-nums">
                OFF {b.off.toFixed(1)}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-[1.5] text-[#666666]">
          허위 실시간 호가를 생성하지 않으며, 상단 버튼 클릭 시 실존 KREAM 상품 페이지(<span className="font-mono-tech">/products/{sku.id}</span>)로 이동합니다.
        </p>
      </div>
    </div>
  );
}
