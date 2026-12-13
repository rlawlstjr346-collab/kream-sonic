import { useEffect, useMemo, useRef, useState } from 'react';
import { KO_NAME, brandsFor, catalogFor, featureLine, groupOf, searchCatalog, topThree } from './catalog';
import { SPECS } from './specs';

const GROUP_WORD = { headphone: '헤드폰', earphone: '이어폰', speaker: '스피커' } as const;
const PLACEHOLDER = {
  headphone: '모델명·브랜드 검색 (예: 모멘텀, px8, 스튜디오, ch720)',
  earphone: '모델명·브랜드 검색 (예: 버즈, 에어팟, 울트라)',
  speaker: '모델명·브랜드 검색 (예: 액톤, 사운드링크, 차지)',
} as const;

export function Chevron({ className = 'cx-chev' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface Props {
  curId: string;
  value: string;
  onChange: (id: string) => void;
}

/**
 * "비교 대상: 모델 · 변경" trigger + two-tier panel: pinned TOP 3 (page product excluded) on top,
 * live search + brand chips over the whole same-category catalog below. Outside click / ESC close.
 */
export function RivalPicker({ curId, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const group = groupOf(curId);
  const word = GROUP_WORD[group];
  const top = useMemo(() => topThree(curId), [curId]);
  const brands = useMemo(() => brandsFor(curId), [curId]);
  const total = useMemo(() => catalogFor(curId).length, [curId]);
  const results = useMemo(() => searchCatalog(curId, query, brand), [curId, query, brand]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    // Phones get a bottom sheet: freeze the page behind it and skip auto-focus (no surprise keyboard).
    const sheet = window.matchMedia('(max-width: 640px)').matches;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    if (sheet) root.style.overflow = 'hidden';
    else inputRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
    };
  }, [open]);

  const pick = (id: string) => {
    onChange(id);
    close(true);
  };

  return (
    <div className="cx-rp" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="cx-rp-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="cx-rp-panel"
        data-testid="rival-trigger"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="cx-rp-k">비교 대상</span>
        <span className="cx-rp-v">{SPECS[value].name}</span>
        <span className="cx-rp-cta">
          변경
          <Chevron />
        </span>
      </button>

      {open && (
        <>
          <div className="cx-rp-scrim" aria-hidden="true" onClick={() => close(false)} />
          <div id="cx-rp-panel" className="cx-rp-panel" role="dialog" aria-label={`비교할 ${word} 고르기`} data-testid="rival-panel">
            <div className="cx-rp-head">
              <p className="cx-rp-title">비교할 {word} 고르기</p>
              <button type="button" className="cx-rp-close" aria-label="닫기" onClick={() => close(true)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="cx-rp-body">
              <section aria-labelledby="cx-rp-top-title">
                <p id="cx-rp-top-title" className="cx-micro">국내 대표 경쟁작 TOP 3</p>
                <ol className="cx-rp-top" data-testid="rival-top3">
                  {top.map((id, i) => (
                    <li key={id}>
                      <button type="button" aria-pressed={value === id} data-rival={id} onClick={() => pick(id)}>
                        <span className="cx-rp-rank">TOP {i + 1}</span>
                        <span className="cx-rp-brand">{SPECS[id].brand}</span>
                        <span className="cx-rp-name">{KO_NAME[id]}</span>
                        <span className="cx-rp-feat">{featureLine(id)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="cx-rp-note">많이 비교되는 플래그십을 SONIC이 고정했습니다. 공인 점유율 통계가 공개되지 않아 점유율 수치는 표기하지 않습니다.</p>
              </section>

              <section aria-labelledby="cx-rp-all-title" className="cx-rp-all">
                <p id="cx-rp-all-title" className="cx-micro">
                  KREAM 검색 연동 {word} 전체에서 고르기 · {total}종
                </p>
                <input
                  ref={inputRef}
                  type="search"
                  className="cx-rp-search"
                  placeholder={PLACEHOLDER[group]}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={`${word} 모델명 또는 브랜드 검색`}
                  data-testid="rival-search"
                />
                <div className="cx-rp-chips no-scrollbar" role="group" aria-label="브랜드 필터">
                  {[null, ...brands].map((b) => (
                    <button key={b ?? 'all'} type="button" aria-pressed={brand === b} onClick={() => setBrand(b)}>
                      {b ?? '전체'}
                    </button>
                  ))}
                </div>
                {results.length > 0 ? (
                  <ul className="cx-rp-list" data-testid="rival-results">
                    {results.map((id) => (
                      <li key={id}>
                        <button type="button" aria-pressed={value === id} data-rival={id} onClick={() => pick(id)}>
                          <span className="cx-rp-brand">{SPECS[id].brand}</span>
                          <span className="cx-rp-name">{KO_NAME[id]}</span>
                          <span className="cx-rp-feat">{featureLine(id)}</span>
                          {value === id && <span className="cx-rp-on">비교 중</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="cx-rp-empty" role="status">
                    &lsquo;{query}&rsquo;에 맞는 {word}가 없습니다. 같은 계측 장비(B&amp;K 5128) 실측 데이터와 제조사 공식 사양이 모두 확인된 모델만 비교할 수
                    있어{group === 'headphone' ? ' Marshall 헤드폰 · WH-1000XM6 등은' : ' 일부 모델은'} 아직 목록에 없습니다.
                  </p>
                )}
                <p className="cx-rp-note">
                  {group === 'speaker'
                    ? '스피커는 공개 실측 곡선이 없어 공식 제원으로만 비교합니다.'
                    : '목록의 모든 모델은 AutoEq 공개 실측 곡선과 제조사 공식 사양이 확인된 제품입니다. 실제 매물 유무는 각 모델의 KREAM 검색에서 확인하세요.'}
                </p>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
