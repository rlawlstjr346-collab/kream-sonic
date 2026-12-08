import { SKUS } from '../data/catalog';
import type { SkuId } from '../types/sonic';
import { IconArrowLeft, IconFileText } from './Icons';

interface TopSlimBarProps {
  activeSkuId: SkuId;
  onSelectSku: (id: SkuId) => void;
  isNoteOpen: boolean;
  onToggleNote: () => void;
}

export function TopSlimBar({
  activeSkuId,
  onSelectSku,
  isNoteOpen,
  onToggleNote,
}: TopSlimBarProps) {
  return (
    <header
      className="sticky top-0 z-40 h-12 w-full bg-white/95 backdrop-blur-sm border-b"
      style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 lg:px-10">
        {/* Left: Neutral SONIC. wordmark */}
        <button
          type="button"
          onClick={() => {
            if (isNoteOpen) onToggleNote();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex shrink-0 items-center gap-2 text-left focus:outline-none cursor-pointer"
          aria-label="SONIC. 홈으로 이동"
        >
          <span className="text-[17px] font-bold tracking-[-0.04em] text-[#222222]">
            SONIC<span className="text-[#EF6253]">.</span>
          </span>
          <span className="hidden sm:inline-block font-mono-tech text-[10px] tracking-[0.06em] uppercase text-[#666666] border-l border-black/10 pl-2">
            HATS LAB
          </span>
        </button>

        {/* Center: 4 SKU Switcher Chips */}
        {!isNoteOpen ? (
          <nav
            aria-label="헤드폰 SKU 선택"
            className="no-scrollbar flex min-w-0 flex-1 items-center justify-start md:justify-center gap-1.5 overflow-x-auto py-1"
          >
            {SKUS.map((sku) => {
              const active = sku.id === activeSkuId;
              return (
                <button
                  key={sku.id}
                  type="button"
                  onClick={() => onSelectSku(sku.id)}
                  aria-pressed={active}
                  data-sku-chip={sku.id}
                  className={[
                    'shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 h-[30px] text-[12px] font-medium tracking-[-0.01em] transition-colors cursor-pointer border',
                    active
                      ? 'bg-[#222222] text-white border-[#222222]'
                      : 'bg-[#F4F4F4] text-[#222222] border-transparent hover:border-black/15',
                  ].join(' ')}
                >
                  <span>{sku.shortName}</span>
                  {sku.chipBadge && (
                    <span
                      className={[
                        'rounded-full px-1.5 py-[1px] text-[10px] font-semibold leading-[1.3]',
                        active
                          ? 'bg-white/15 text-white'
                          : sku.tradeType === 'BRAND_DIRECT'
                            ? 'bg-white text-[#222222] border border-black/10'
                            : 'bg-[#222222]/8 text-[#595959]',
                      ].join(' ')}
                    >
                      {sku.chipBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center text-[12px] font-medium text-[#666666]">
            기획 노트 · KREAM 테크 헤드폰 청감 쇼룸 설계 근거
          </div>
        )}

        {/* Right: High-readability Planning Note toggle */}
        <button
          type="button"
          onClick={onToggleNote}
          data-testid="toggle-planning-note"
          className={[
            'shrink-0 inline-flex items-center gap-1.5 rounded-md px-3 h-[32px] text-[12px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer border',
            isNoteOpen
              ? 'bg-[#F4F4F4] text-[#222222] border-black/15 hover:bg-[#EAEAEA]'
              : 'bg-[#222222] text-white border-[#222222] hover:bg-[#3A3A3A]',
          ].join(' ')}
        >
          {isNoteOpen ? (
            <>
              <IconArrowLeft size={14} />
              <span>PDP로 돌아가기</span>
            </>
          ) : (
            <>
              <IconFileText size={14} />
              <span>기획 노트</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
