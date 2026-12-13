import { useLayoutEffect, useRef } from 'react';
import { AUDIO_CATEGORIES, SKUS } from '../data/catalog';
import type { SkuId } from '../types/sonic';
import { IconArrowLeft } from './Icons';

interface TopSlimBarProps {
  activeSkuId: SkuId;
  onSelectSku: (id: SkuId) => void;
  isNoteOpen: boolean;
  onToggleNote: () => void;
}

function CategoryTabStrip({
  activeSkuId,
  onSelectSku,
  className,
}: {
  activeSkuId: SkuId;
  onSelectSku: (id: SkuId) => void;
  className: string;
}) {
  return (
    <nav aria-label="음향 카테고리 및 모델 선택" className={className}>
      {AUDIO_CATEGORIES.map((cat, idx) => {
        const items = SKUS.filter((s) => s.category === cat.id);
        return (
          <div key={cat.id} className="shrink-0 flex items-center gap-1.5">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="mx-1 h-3.5 w-px shrink-0 bg-black/10"
              />
            )}
            <span
              data-category-label={cat.id}
              className="shrink-0 text-[11px] font-semibold tracking-[-0.01em] text-[#767676] select-none pr-0.5"
            >
              {cat.label}
            </span>
            {items.map((sku) => {
              const active = sku.id === activeSkuId;
              return (
                <button
                  key={sku.id}
                  type="button"
                  onClick={() => onSelectSku(sku.id)}
                  aria-pressed={active}
                  data-sku-chip={sku.id}
                  className={[
                    'shrink-0 whitespace-nowrap rounded-full px-2.5 sm:px-3 h-[30px] text-[12px] sm:text-[12.5px] tracking-[-0.01em] transition-colors cursor-pointer',
                    active
                      ? 'bg-[#222222] text-white font-semibold'
                      : 'text-[#595959] font-medium hover:bg-[#F4F4F4] hover:text-[#222222]',
                  ].join(' ')}
                >
                  {sku.shortName}
                </button>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export function TopSlimBar({
  activeSkuId,
  onSelectSku,
  isNoteOpen,
  onToggleNote,
}: TopSlimBarProps) {
  const ref = useRef<HTMLElement>(null);

  // Publish the rendered header height (1 row desktop / 2 rows mobile) so the sticky anchor bar
  // and every section's scroll-margin-top sit exactly below it instead of under it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--header-h', `${el.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header
      ref={ref}
      className="sticky top-0 z-40 w-full border-b border-[#EBEBEB] bg-white"
    >
      <div className="mx-auto flex h-[56px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Left: Clean Neutral Wordmark */}
        <button
          type="button"
          onClick={() => {
            if (isNoteOpen) onToggleNote();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="shrink-0 text-[18px] font-bold tracking-[-0.04em] text-[#222222] cursor-pointer focus:outline-none"
          aria-label="SONIC. 홈"
        >
          SONIC<span className="text-[#EF6253]">.</span>
        </button>

        {/* Center (Desktop >= lg): Single-row categorized 5-SKU tabs */}
        {!isNoteOpen ? (
          <CategoryTabStrip
            activeSkuId={activeSkuId}
            onSelectSku={onSelectSku}
            className="no-scrollbar hidden lg:flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto"
          />
        ) : (
          <div className="hidden lg:block flex-1" />
        )}

        {/* Right: Single clean Concept Note toggle */}
        <button
          type="button"
          onClick={onToggleNote}
          data-testid="toggle-planning-note"
          className={[
            'shrink-0 inline-flex items-center gap-1.5 rounded-md px-3 sm:px-3.5 h-[32px] sm:h-[34px] text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer',
            isNoteOpen
              ? 'bg-[#F4F4F4] text-[#222222] hover:bg-[#EAEAEA]'
              : 'bg-[#222222] text-white hover:bg-[#3A3A3A]',
          ].join(' ')}
        >
          {isNoteOpen ? (
            <>
              <IconArrowLeft size={14} />
              <span>상품 페이지로 돌아가기</span>
            </>
          ) : (
            <span>기획 노트</span>
          )}
        </button>
      </div>

      {/* Mobile & Tablet (< lg): Clean dedicated horizontal-scroll category tab strip with zero clipping */}
      {!isNoteOpen && (
        <div className="lg:hidden w-full border-t border-[#EBEBEB] bg-white">
          <CategoryTabStrip
            activeSkuId={activeSkuId}
            onSelectSku={onSelectSku}
            className="no-scrollbar flex h-[44px] w-full items-center gap-1.5 overflow-x-auto px-4 sm:px-6"
          />
        </div>
      )}
    </header>
  );
}
