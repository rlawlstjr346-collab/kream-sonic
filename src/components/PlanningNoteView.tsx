import { EXTERNAL_BENCHMARKS } from '../data/catalog';
import { IconArrowLeft, IconArrowUpRight } from './Icons';

interface PlanningNoteViewProps {
  onBackToPdp: () => void;
}

export function PlanningNoteView({ onBackToPdp }: PlanningNoteViewProps) {
  return (
    <article
      data-testid="planning-note-view"
      className="mx-auto w-full max-w-[740px] px-5 sm:px-6 pt-10 pb-24 text-[#222222]"
    >
      {/* Editorial Eyebrow & Title (Toss Tech / Apple Newsroom hierarchy) */}
      <header className="pb-8 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}>
        <div className="font-mono-tech text-[11px] font-semibold tracking-[0.08em] uppercase text-[#EF6253]">
          PRODUCT STRATEGY NOTE · SONIC. MVP
        </div>
        <h1
          className="mt-3 font-bold tracking-[-0.03em] leading-[1.22] text-[#222222]"
          style={{ fontSize: 'var(--text-editorial-hero)' }}
        >
          비어 있던 헤드폰 상세 탭을
          <br />
          고감도 청감 쇼룸으로 바꾸는 설계
        </h1>
        <p className="mt-4 text-[16px] leading-[1.72] text-[#595959]">
          KREAM 테크 카테고리에서 50만~200만 원대 프리미엄 헤드폰은 이미 핵심 거래 품목으로 자리 잡았습니다.
          그러나 실제 상품 상세페이지(PDP)의 <strong className="text-[#222222]">상세 정보</strong> 슬롯은
          누끼 사진의 단순 반복이거나 완전 공백으로 남아 있습니다. <strong className="text-[#222222]">SONIC.</strong>은
          이 공백에 귀모형 마이크(HATS) 기반의 무점수 사전 청감 모듈을 매립해, 구매 전환과 글로벌 오디오 브랜드 공식 입점을 동시에 견인하는 아키텍처 제안입니다.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-tech text-[11.5px] text-[#666666]">
          <span>LIVE AUDIT: 2026.12.08</span>
          <span>TARGET: 4 VERIFIED SKUS</span>
          <span>PIPELINE: 4097-TAP LINEAR-PHASE FIR</span>
        </div>
      </header>

      {/* SECTION 1: Global Benchmarks */}
      <section className="pt-10 pb-10 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}>
        <div className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#666666]">
          01 · GLOBAL BENCHMARK EVIDENCE
        </div>
        <h2
          className="mt-2 font-bold tracking-[-0.025em] leading-[1.3] text-[#222222]"
          style={{ fontSize: 'var(--text-editorial-h2)' }}
        >
          해외 오디오 커머스·검증 플랫폼은 이미 ‘듣고 사는 경험’을 표준화했습니다
        </h2>
        <p className="mt-3.5 text-[15.5px] leading-[1.78] text-[#3A3A3A]">
          고단가 음향 기기의 온라인 구매 장벽은 스펙표로 해소되지 않습니다. 미국 대표 오디오 리테일러 Crutchfield와
          65개 이상 글로벌 제조사가 공식 참여하는 Audio Test Kitchen은 표준화된 실험실 계측 음원을 웹 플레이어로 제공해
          ‘실제 매장에 가지 않고도 음향 성향 차이를 이해하는 경험’을 증명했습니다.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {EXTERNAL_BENCHMARKS.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border bg-[#FAFAFA] p-4 transition-colors hover:border-black/25 hover:bg-white"
              style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#666666]">
                    {item.category}
                  </span>
                  <IconArrowUpRight
                    size={14}
                    className="text-[#666666] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#222222]"
                  />
                </div>
                <h3 className="mt-1.5 text-[15px] font-bold tracking-[-0.02em] text-[#222222]">
                  {item.name}
                </h3>
                <div className="mt-1 inline-block rounded bg-white px-2 py-0.5 font-mono-tech text-[11px] font-medium text-[#222222] border border-black/8">
                  {item.metric}
                </div>
                <p className="mt-2.5 text-[13px] leading-[1.6] text-[#595959]">
                  {item.summary}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 2: Enterprise Risk Defense SVG Diagram */}
      <section className="pt-10 pb-10 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}>
        <div className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#666666]">
          02 · ENTERPRISE RISK GOVERNANCE
        </div>
        <h2
          className="mt-2 font-bold tracking-[-0.025em] leading-[1.3] text-[#222222]"
          style={{ fontSize: 'var(--text-editorial-h2)' }}
        >
          줄 세우기와 가짜 EQ를 배제한 3중 리스크 방어 구조
        </h2>
        <p className="mt-3.5 text-[15.5px] leading-[1.78] text-[#3A3A3A]">
          커머스 플랫폼이 특정 브랜드의 ANC 성능을 점수화하거나 순위를 매기는 순간, 제조사 공식 입점 협의는
          즉시 경직되고 표시광고법 분쟁 리스크가 발생합니다. 또한 브라우저에서 임의의 단일 필터로 소리를 뭉개는
          ‘가짜 노캔’은 음향에 민감한 코어 유저의 신뢰를 한 번에 무너뜨립니다. SONIC.은 이를 3단계 구조로 원천 차단합니다.
        </p>

        {/* Crisp Custom Inline SVG Architecture Diagram */}
        <div
          className="mt-6 rounded-xl border bg-[#FAFAFA] p-4 sm:p-5 overflow-x-auto"
          style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
        >
          <svg
            viewBox="0 0 680 270"
            className="w-full min-w-[540px] h-auto"
            role="img"
            aria-label="SONIC. 3중 기업 리스크 방어 아키텍처 다이어그램"
          >
            {/* Layer 1: Audio Provenance */}
            <rect x="8" y="14" width="204" height="162" rx="10" fill="#FFFFFF" stroke="#D8D8D8" strokeWidth="1.2" />
            <text x="22" y="38" fill="#666666" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              LAYER 01 · AUDIO INTEGRITY
            </text>
            <text x="22" y="60" fill="#222222" fontSize="13.5" fontFamily="Pretendard Variable, sans-serif" fontWeight="700">
              가짜 런타임 EQ 배제
            </text>
            <rect x="22" y="74" width="176" height="36" rx="6" fill="#F4F4F4" />
            <text x="32" y="90" fill="#222222" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              MVP: 4097-tap FIR 베이크
            </text>
            <text x="32" y="103" fill="#666666" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              CC0 Raw + RTINGS HATS Curve
            </text>
            <rect x="22" y="120" width="176" height="42" rx="6" fill="#222222" />
            <text x="32" y="137" fill="#FFFFFF" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              상용: 공인 HATS 랩 WAV
            </text>
            <text x="32" y="152" fill="#CFCFCF" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              코드 변경 0줄 · 1:1 파일 교체
            </text>

            {/* Arrow 1 -> 2 */}
            <path d="M214 95 L236 95" stroke="#222222" strokeWidth="1.5" />
            <path d="M231 90 L237 95 L231 100" fill="none" stroke="#222222" strokeWidth="1.5" />

            {/* Layer 2: Brand-Neutral Comparison */}
            <rect x="238" y="14" width="204" height="162" rx="10" fill="#FFFFFF" stroke="#D8D8D8" strokeWidth="1.2" />
            <text x="252" y="38" fill="#666666" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              LAYER 02 · BRAND NEUTRALITY
            </text>
            <text x="252" y="60" fill="#222222" fontSize="13.5" fontFamily="Pretendard Variable, sans-serif" fontWeight="700">
              무점수 · 자기 기준선 비교
            </text>
            <rect x="252" y="74" width="176" height="36" rx="6" fill="#FFF3F1" stroke="#EF6253" strokeOpacity="0.35" />
            <text x="262" y="90" fill="#B83227" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              총점 · 순위 · 1위 표기 0%
            </text>
            <text x="262" y="103" fill="#B83227" fontSize="9.5" fontFamily="Pretendard Variable, sans-serif">
              제조사 반발 및 비교광고 분쟁 차단
            </text>
            <rect x="252" y="120" width="176" height="42" rx="6" fill="#F4F4F4" />
            <text x="262" y="137" fill="#222222" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              ANC OFF 유령 기준선 대비
            </text>
            <text x="262" y="152" fill="#666666" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              LOW / MID / HIGH 3대역 ΔdB
            </text>

            {/* Arrow 2 -> 3 */}
            <path d="M444 95 L466 95" stroke="#222222" strokeWidth="1.5" />
            <path d="M461 90 L467 95 L461 100" fill="none" stroke="#222222" strokeWidth="1.5" />

            {/* Layer 3: Transparency & Legal */}
            <rect x="468" y="14" width="204" height="162" rx="10" fill="#FFFFFF" stroke="#D8D8D8" strokeWidth="1.2" />
            <text x="482" y="38" fill="#666666" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              LAYER 03 · DISCLOSURE UX
            </text>
            <text x="482" y="60" fill="#222222" fontSize="13.5" fontFamily="Pretendard Variable, sans-serif" fontWeight="700">
              투명한 등급 · 면책 고지
            </text>
            <rect x="482" y="74" width="176" height="36" rx="6" fill="#F4F4F4" />
            <text x="492" y="90" fill="#222222" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              실측 vs 프리뷰 커브 구분
            </text>
            <text x="492" y="103" fill="#666666" fontSize="9.5" fontFamily="Pretendard Variable, sans-serif">
              H100 미등재 상태 정직 고지
            </text>
            <rect x="482" y="120" width="176" height="42" rx="6" fill="#F4F4F4" />
            <text x="492" y="137" fill="#222222" fontSize="11" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              재생 기기·착용 밀폐도 고지
            </text>
            <text x="492" y="152" fill="#666666" fontSize="9.5" fontFamily="Pretendard Variable, sans-serif">
              이어폰 권장 + STYLE 안경 후기 연동
            </text>

            {/* Bottom Outcome Bar */}
            <rect x="8" y="196" width="664" height="58" rx="10" fill="#222222" />
            <text x="26" y="220" fill="#EF6253" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              GOVERNANCE OUTCOME
            </text>
            <text x="26" y="241" fill="#FFFFFF" fontSize="13" fontFamily="Pretendard Variable, sans-serif" fontWeight="600">
              제조사가 안심하고 자사 플래그십 음향 데이터를 공식 위탁할 수 있는 중립 청감 인프라 확보
            </text>
          </svg>
        </div>
      </section>

      {/* SECTION 3: B2B Brand Onboarding Flywheel */}
      <section className="pt-10 pb-10 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}>
        <div className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#666666]">
          03 · B2B OFFICIAL BRAND ONBOARDING LOGIC
        </div>
        <h2
          className="mt-2 font-bold tracking-[-0.025em] leading-[1.3] text-[#222222]"
          style={{ fontSize: 'var(--text-editorial-h2)' }}
        >
          상세 탭의 공백을 ‘브랜드 공식 사운드 쇼룸’으로 전환하는 B2B 선순환
        </h2>
        <p className="mt-3.5 text-[15.5px] leading-[1.78] text-[#3A3A3A]">
          실제 KREAM 라이브 실측 결과, AirPods Max(<span className="font-mono-tech">/348143</span>)와 WH-1000XM6(
          <span className="font-mono-tech">/539228</span>)의 <strong className="text-[#222222]">상세 정보</strong> 탭에는
          상단 누끼 이미지만 반복 노출되고 있었으며, 219만 원대 하이엔드 모델인 Bang &amp; Olufsen Beoplay H100(
          <span className="font-mono-tech">/508272</span>)은 상세 섹션 자체가 완전히 비어 있었습니다. Bowers &amp; Wilkins Px8은
          아예 카탈로그 미등록 상태였습니다.
        </p>

        <div className="mt-5 space-y-3">
          {[
            {
              step: 'STEP 01',
              title: '유휴 PDP 슬롯의 미디어 자산화',
              desc: '기존 거래·입찰 우측 컬럼을 1px도 훼손하지 않고, 좌측 680px 상세 최상단을 고감도 청감 슬롯으로 자산화합니다.',
            },
            {
              step: 'STEP 02',
              title: '프리미엄 오디오 브랜드의 공식 입점 명분 제공',
              desc: 'BOSE(/699225)처럼 브랜드 직배송으로 입점하거나 B&O·B&W·Sennheiser 등 하이엔드 브랜드를 유치할 때, 단순 최저가 경쟁이 아닌 "공인 HATS 사운드 쇼룸"을 독점 마케팅 지면으로 제안할 수 있습니다.',
            },
            {
              step: 'STEP 03',
              title: '청감(SONIC.) → 실착(STYLE) → 직거래 전환 완결',
              desc: '오프라인 청음숍 방문 없이 지하철·카페·기내 정숙성과 안경 착용 핏을 한 화면에서 검증하므로 고단가 테크 객단가(AOV) 상승과 단순 변심 반품 감소를 동시에 달성합니다.',
            },
          ].map((row) => (
            <div
              key={row.step}
              className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5 rounded-xl border bg-white p-4"
              style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
            >
              <span className="shrink-0 font-mono-tech text-[11px] font-semibold text-[#EF6253] pt-0.5">
                {row.step}
              </span>
              <div>
                <h3 className="text-[14.5px] font-bold text-[#222222]">{row.title}</h3>
                <p className="mt-1 text-[13.5px] leading-[1.65] text-[#595959]">{row.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: 72-Hour MVP Scope */}
      <section className="pt-10">
        <div className="font-mono-tech text-[11px] font-semibold tracking-[0.06em] uppercase text-[#666666]">
          04 · 72-HOUR MVP VERIFICATION SCOPE
        </div>
        <h2
          className="mt-2 font-bold tracking-[-0.025em] leading-[1.3] text-[#222222]"
          style={{ fontSize: 'var(--text-editorial-h2)' }}
        >
          72시간 MVP 검증 범위와 상용 전환 로드맵
        </h2>

        <div className="mt-5 overflow-x-auto rounded-xl border" style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}>
          <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-[#F4F4F4] text-[#222222]">
                <th className="py-3 px-4 font-semibold border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>항목</th>
                <th className="py-3 px-4 font-semibold border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>72시간 MVP (현재 구현)</th>
                <th className="py-3 px-4 font-semibold border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>상용 운영 전환 (Phase 2)</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#222222]">음원 파이프라인</td>
                <td className="py-3 px-4 text-[#595959]">CC0 실녹음 4종 × 4097-tap 선형위상 FIR 사전 베이크 (48 WAV)</td>
                <td className="py-3 px-4 text-[#222222]">공인 HATS 랩(B&amp;K 5128) 실녹음 WAV 1:1 직교체 (코드 수정 0줄)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#222222]">재생 엔진</td>
                <td className="py-3 px-4 text-[#595959]">단일 t0 3모드 동시 루프 · 20ms cos/sin 등전력 크로스페이드</td>
                <td className="py-3 px-4 text-[#222222]">동일 엔진 유지 + CDN Edge 캐싱 + 재생 기기 보정 프로파일 옵션</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#222222]">배포·임베드</td>
                <td className="py-3 px-4 text-[#595959]">Cloudflare Pages 정적 호환 + `/embed?sku=...` 단독 위젯</td>
                <td className="py-3 px-4 text-[#222222]">KREAM SDUI 상세 슬롯 웹뷰 / iframe 네이티브 삽입</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#222222]">핵심 검증 KPI</td>
                <td className="py-3 px-4 text-[#595959]">모드 전환 완주율, 씬 체류시간, `[KREAM 매물 보기]` 클릭 전환</td>
                <td className="py-3 px-4 text-[#222222]">고단가 테크 PDP 체류시간, 브랜드 직배송 입점 파이프라인 수</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onBackToPdp}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#222222] px-6 text-[13.5px] font-semibold text-white hover:bg-[#383838] transition-colors cursor-pointer"
          >
            <IconArrowLeft size={15} />
            <span>SONIC. 청감 데모 PDP로 돌아가기</span>
          </button>
        </div>
      </section>
    </article>
  );
}
