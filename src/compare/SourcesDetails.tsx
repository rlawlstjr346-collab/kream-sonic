import { IconArrowUpRight } from '../components/Icons';
import { data } from './analysis';
import { SPECS } from './specs';

const METHOD_LINKS = [
  { label: 'AutoEq 원시 측정 데이터 저장소 (MIT)', url: 'https://github.com/jaakkopasanen/AutoEq' },
  { label: 'RTINGS 주파수 응답 계측 방법론', url: 'https://www.rtings.com/headphones/tests/sound-quality/frequency-response' },
];

/** Collapsible data-transparency block: measurement basis + every official spec document used on this page. */
export function SourcesDetails({ specIds, measured }: { specIds: string[]; measured: boolean }) {
  const seen = new Set<string>();
  const docs = specIds.flatMap((id) => SPECS[id].sources.map((s) => ({ ...s, product: SPECS[id].short }))).filter((s) => {
    if (seen.has(s.url)) return false;
    seen.add(s.url);
    return true;
  });
  return (
    <details className="cx-details" data-testid="sources-details">
      <summary>
        <span>계측 기준 · 공식 물리 제원 출처</span>
        <svg viewBox="0 0 20 20" className="cx-chevron" aria-hidden="true">
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="cx-details-body">
        {measured && (
          <dl className="cx-facts cx-facts-tight">
            <div><dt>원시 데이터</dt><dd>{data.source}</dd></div>
            <div><dt>계측 장비</dt><dd>{data.rig} · 헤드폰·이어폰 {Object.keys(data.devices).length}종 동일 장비</dd></div>
            <div><dt>기준 타깃</dt><dd>{data.target}</dd></div>
            <div><dt>정규화</dt><dd>{data.anchorHz[0]} Hz–{data.anchorHz[1] / 1000} kHz 평균 = 0 dB · 그래프 {data.smoothing} · 대역 평균은 스무딩 전 값</dd></div>
          </dl>
        )}
        <ul className="cx-source-list">
          {[...(measured ? METHOD_LINKS.map((m) => ({ ...m, product: '계측' })) : []), ...docs].map((s) => (
            <li key={s.url}>
              <span>{s.product}</span>
              <a className="cx-link" href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label}
                <IconArrowUpRight size={12} />
              </a>
            </li>
          ))}
        </ul>
        <p className="cx-note">제원은 2026년 12월 13일 기준 각 제조사 공식 문서에 표기된 값만 옮겼습니다. 공식 문서에 없는 항목은 &lsquo;공식 미기재&rsquo;로 남깁니다.</p>
      </div>
    </details>
  );
}
