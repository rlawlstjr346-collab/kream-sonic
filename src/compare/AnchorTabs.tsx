import { useEffect, useRef, useState } from 'react';

export const ANCHORS = [
  { id: 'sec-spec', label: '핵심 제원 · 궁합' },
  { id: 'sec-acoustic', label: '실측 음향 · 차음 분석' },
  { id: 'sec-compare', label: '경쟁 매물 1:1 비교' },
  { id: 'sec-field', label: '실환경 수음 체감' },
] as const;

/** KREAM-style slim section tabs, sticky under the header; the active tab follows the scroll position. */
export function AnchorTabs() {
  const [active, setActive] = useState<string>(ANCHORS[0].id);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const root = getComputedStyle(document.documentElement);
      const offset = parseFloat(root.getPropertyValue('--header-h')) + parseFloat(root.getPropertyValue('--anchor-h')) + 24;
      let current: string = ANCHORS[0].id;
      for (const a of ANCHORS) {
        const el = document.getElementById(a.id);
        if (el && el.getBoundingClientRect().top <= offset) current = a.id;
      }
      // At the very bottom the last section may never reach the offset line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = ANCHORS[ANCHORS.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Keep the active tab fully visible inside the horizontally scrolling strip (phones).
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    const tab = strip?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const left = tab.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: Math.max(0, left - 16), behavior: 'smooth' });
    }
  }, [active]);

  return (
    <nav className="cx-anchors" aria-label="상세 섹션 바로가기" data-testid="anchor-tabs">
      <div ref={stripRef} className="cx-anchors-inner no-scrollbar">
        {ANCHORS.map((a) => (
          <a
            key={a.id}
            href={`#${a.id}`}
            className="cx-anchor"
            aria-current={active === a.id ? 'true' : undefined}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(a.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              history.replaceState(null, '', `${location.pathname}${location.search}#${a.id}`);
            }}
          >
            {a.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
