import { useEffect } from 'react';
import { SKU_SPEC, SPECS } from '../compare/specs';
import { SKUS } from '../data/catalog';
import { NOTE_REFERENCE_LINKS } from '../data/noteReference';
import { IconArrowUpRight } from './Icons';
import { SelfRecordingSlot } from './SelfRecordingSlot';

/** Manufacturer spec documents behind the five products on the page (HTTP 200 verified 2026-12-13). */
const OFFICIAL_SPEC_LINKS = Object.values(
  SKUS.reduce<Record<string, { kind: string; title: string; url: string }>>((acc, sku) => {
    const spec = SPECS[SKU_SPEC[sku.id]];
    for (const s of spec.sources) {
      // One row per document; products sharing it (Apple compare page) are listed together.
      acc[s.url] = acc[s.url] ? { ...acc[s.url], kind: `${acc[s.url].kind} · ${spec.short}` } : { kind: spec.short, title: s.label, url: s.url };
    }
    return acc;
  }, {}),
);

const SECTION_TITLE = 'text-[19px] sm:text-[20px] font-semibold leading-[1.45] tracking-[-0.015em] text-[#222222]';
const BODY = 'mt-4 text-[16.5px] leading-[1.82] text-[#333333]';

const VERIFY_ROLES = [
  {
    title: '시각 검증 · ±10 dB 공인 실측 오버레이',
    lines: ['B&K 5128로 계측한 AutoEq 주파수 응답을 원음 0 dB 기준선 위에 겹칩니다.', '경쟁 매물과의 저음·중음·고음 격차를 dB 단위로 대조합니다.'],
  },
  {
    title: '청감 검증 · 실환경 바이노럴 수음 구간',
    lines: ['대중교통·일상 소음 속 바이노럴 수음 영상을 구간별로 연결합니다.', '노이즈캔슬링과 공간감을 귀로 직접 가늠합니다.'],
  },
] as const;

function ReferenceList({ items }: { items: readonly { kind: string; title: string; url: string }[] }) {
  return (
    <ul className="divide-y divide-[#EBEBEB] border-y border-[#EBEBEB]">
      {items.map((r) => (
        <li key={r.url} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
          <span className="shrink-0 text-[13px] font-medium text-[#6E6E73] sm:w-[9em]">{r.kind}</span>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-1 text-[15px] leading-[1.55] text-[#222222] underline decoration-[#C7C7CC] underline-offset-[3px] hover:decoration-[#222222]"
          >
            <span>{r.title}</span>
            <IconArrowUpRight size={13} className="mt-[5px] shrink-0" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PlanningNoteView() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, []);

  return (
    <div className="w-full bg-[#FFFFFF]">
      <article data-testid="planning-note-view" className="mx-auto w-full max-w-[740px] px-6 py-16 lg:py-24 [word-break:keep-all]">
        <header>
          <p className="text-[12px] font-semibold tracking-[0.12em] text-[#6E6E73]">CONCEPT NOTE · SONIC.</p>
          <h1 className="mt-4 font-bold leading-[1.28] tracking-[-0.025em] text-[#222222]" style={{ fontSize: 'clamp(26px, 3vw, 36px)' }}>
            스펙표 숫자 너머의 소리와 체감을 검증해, 소비자가 의식적으로 KREAM 테크를 찾게 만듭니다.
          </h1>
          <p className="mt-6 text-[16.5px] leading-[1.82] text-[#333333]">
            헤드폰과 스피커는 흰 배경의 단품 사진과 네 줄짜리 발매 정보만으로 결제를 결정하기 어려운 대표적인 테크 품목입니다. 실제 구매 직전 소비자가 유튜브와 음향
            커뮤니티를 오가며 확인하는 실측 음색·차음 체감·기기 간 궁합을 KREAM 상세페이지 한 장 안으로 끌어와, 단순 최저가 비교를 넘어 플랫폼에 머물고 구매할 근거를
            설계했습니다.
          </p>
        </header>

        <section data-note-section="01" className="mt-12 border-t border-[#EBEBEB] pt-10">
          <h2 className={SECTION_TITLE}>01 · 구매 직전의 이탈은 정보의 공백에서 시작됩니다</h2>
          <p className={BODY}>
            40만 원에서 80만 원대의 음향 기기를 살 때 소비자가 진짜 궁금해하는 것은 드라이버 구경 몇 mm 같은 단편 수치가 아닙니다. 내 스마트폰 OS에서 제 음질이
            나오는지, 출퇴근 지하철 소음이 얼마나 줄어드는지, 경쟁 모델과 비교해 저음과 보컬 성향이 어떻게 다른지를 확인하기 위해 결국 외부 리뷰 5~6개를 찾아 떠나게
            됩니다. 이 탐색 과정을 상세페이지 내부의 표준화된 데이터로 해결할 때 소비자는 가격 검색 이전에 의식적으로 KREAM을 먼저 찾게 됩니다.
          </p>
        </section>

        <section data-note-section="02" className="mt-12 border-t border-[#EBEBEB] pt-10">
          <h2 className={SECTION_TITLE}>02 · 눈으로 읽는 실측 곡선과 귀로 확인하는 현장 수음</h2>
          <p className={BODY}>
            주관적인 감상평 대신 두 가지 객관적 기준을 나란히 배치했습니다. 첫째는 공인 이어 시뮬레이터(Brüel &amp; Kjær 5128)로 계측된 AutoEq 주파수 응답 데이터를
            스튜디오 중립(0 dB) 기준선 위에 겹쳐, 경쟁 매물과의 저음·중음·고음 밸런스 차이를 직관적으로 대조하는 시각 지표입니다. 둘째는 실제 대중교통과 일상 소음
            환경에서 바이노럴 마이크로 기록한 수음 영상을 구간별로 연결해 노이즈캔슬링과 공간감을 귀로 직접 가늠하게 하는 청감 지표입니다.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2" data-note-verify-roles>
            {VERIFY_ROLES.map((r) => (
              <div key={r.title} className="rounded-xl border border-[#EBEBEB] bg-[#FAFAFA] px-5 py-5">
                <p className="text-[15px] font-semibold leading-[1.5] text-[#222222]">{r.title}</p>
                <ul className="mt-2.5 space-y-1">
                  {r.lines.map((l) => (
                    <li key={l} className="text-[14.5px] leading-[1.7] text-[#444444]">
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section data-note-section="03" className="mt-12 border-t border-[#EBEBEB] pt-10">
          <h2 className={SECTION_TITLE}>03 · 단일 브랜드 스토어가 줄 수 없는 중립 플랫폼의 비교 경험</h2>
          <p className={BODY}>
            제조사 공식 홈페이지는 자사 라인업 안에서의 장점만 보여줄 뿐, 소비자가 실제로 저울질하는 타사 경쟁 기기와의 음색 차이나 OS별 코덱 유불리를 나란히 짚어주지
            않습니다. 여러 브랜드의 신품과 리퍼·중고 매물이 한곳에서 거래되는 KREAM이야말로 제조사 홍보 문구가 아닌 동일한 잣대 위에서 기기를 1:1로 대조해 줄 수 있는
            가장 적합한 중립 지대입니다.
          </p>
        </section>

        <section data-note-section="04" className="mt-12 border-t border-[#EBEBEB] pt-10">
          <h2 className={SECTION_TITLE}>04 · 이 프로토타입의 구현 기준과 자체 수음 실험 로드맵</h2>
          <p className={BODY}>
            현재 프로토타입은 KREAM 테크 주력 음향 매물 5종을 대상으로 Apple의 핵심 제원 위계와 RTINGS·AutoEq의 실측 비교 문법을 KREAM 모노톤 디자인 시스템 안에 통합해
            구현했습니다. 나아가 외부 수음 영상 참조에 그치지 않고, 스튜디오 오픈형 표준 레퍼런스 헤드폰(Sennheiser HD 600)과 초지향성 콘덴서 마이크(Sennheiser MKH
            416) 기반의 자체 수음 환경을 구축해 동일 음원·동일 거리에서의 기기별 음색 변화와 외부 누음 실측 샘플을 직접 녹음·적재하는 단계로 고도화할 예정입니다.
          </p>
          <SelfRecordingSlot />
        </section>

        <section data-note-references aria-labelledby="note-ref-title" className="mt-14 border-t border-[#EBEBEB] pt-10">
          <h2 id="note-ref-title" className="text-[12px] font-semibold tracking-[0.12em] text-[#6E6E73]">
            참고 데이터 · 방법론 출처
          </h2>
          <div className="mt-5">
            <ReferenceList items={NOTE_REFERENCE_LINKS} />
          </div>
          <p className="mt-8 text-[12px] font-semibold tracking-[0.12em] text-[#6E6E73]">제조사 공식 사양서</p>
          <div className="mt-4">
            <ReferenceList items={OFFICIAL_SPEC_LINKS} />
          </div>
        </section>
      </article>
    </div>
  );
}
