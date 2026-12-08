import { IconArrowLeft } from './Icons';

interface PlanningNoteViewProps {
  onBackToPdp: () => void;
}

export function PlanningNoteView({ onBackToPdp }: PlanningNoteViewProps) {
  return (
    <div className="w-full bg-white">
      <article
        data-testid="planning-note-view"
        className="mx-auto w-full max-w-[720px] px-5 sm:px-6 pt-14 pb-28 text-[#222222]"
      >
        <header className="pb-10 border-b" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
          <div className="font-mono-tech text-[12px] font-semibold tracking-[0.08em] uppercase text-[#666666]">
            CONCEPT NOTE
          </div>
          <h1
            className="mt-4 font-bold tracking-[-0.03em] leading-[1.28] text-[#222222]"
            style={{ fontSize: 'clamp(26px, 3vw, 36px)' }}
          >
            스펙 숫자만으로는 알 수 없는 소리와 차음을 상세페이지 안에서 바로 들려줍니다.
          </h1>
          <p className="mt-6 text-[17px] leading-[1.75] text-[#4A4A4A]">
            헤드폰과 이어폰은 KREAM 테크에서 가장 거래가 활발한 주력 카테고리이지만, 현재 구매 페이지 하단의 상세 영역은 단품 사진 한 장만 반복되거나 비어 있습니다. 단순 변심 반품이 불가능한 거래 구조에서 구매자가 외부 리뷰를 찾아 헤매지 않도록, 해외에서 이미 검증된 머리 모형(바이노럴) 마이크 수음 테스트를 상세페이지 안으로 가져왔습니다.
          </p>
        </header>

        <div className="mt-12 space-y-12">
          <section>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] leading-[1.35] text-[#222222]">
              01 · -42dB 같은 숫자 스펙이 주지 못하는 구매 확신
            </h2>
            <p className="mt-3.5 text-[17px] leading-[1.75] text-[#333333]">
              음향기기를 살 때 가장 궁금한 것은 표에 적힌 숫자가 아니라 실제 일상 소음이 얼마나 자연스럽게 걸러지는지, 어떤 음색 결을 가졌는지입니다. 비어 있는 상세 영역 때문에 결제 직전 유튜브를 찾아 이탈하던 흐름을 구매 페이지 안에서 바로 이어줍니다.
            </p>
          </section>

          <section>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] leading-[1.35] text-[#222222]">
              02 · 해외에서 이미 검증된 머리 모형(바이노럴) 마이크 수음 방식
            </h2>
            <p className="mt-3.5 text-[17px] leading-[1.75] text-[#333333]">
              해외 오디오 리뷰 채널과 전문 음향 플랫폼에서는 사람의 귀와 머리 구조를 모사한 바이노럴 마이크에 실제 헤드폰을 씌워 노이즈캔슬링 변화와 음질을 들려주는 방식이 이미 활발히 쓰이고 있습니다. 플랫폼이 임의로 점수를 매겨 브랜드를 줄 세우는 대신, 이어폰만 끼면 누구나 체감할 수 있는 실제 수음 영상을 제품별로 연결했습니다.
            </p>
          </section>

          <section>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] leading-[1.35] text-[#222222]">
              03 · 청감 중심의 상세 경험이 만드는 오디오 브랜드 입점 선순환
            </h2>
            <p className="mt-3.5 text-[17px] leading-[1.75] text-[#333333]">
              프리미엄 음향 브랜드들이 일반 오픈마켓 입점을 주저하는 이유는 최저가 경쟁 속에서 제품의 사운드 기술력과 브랜드 감도가 묻히기 때문입니다. KREAM이 오디오 기기의 성능을 가장 직관적이고 감도 높게 전달하는 무대가 될수록, 개인 간 리셀 거래를 넘어 글로벌 오디오 브랜드들의 공식 입점도 자연스럽게 확대될 것이라 생각했습니다.
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
          <button
            type="button"
            onClick={onBackToPdp}
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#222222] hover:text-[#EF6253] transition-colors cursor-pointer"
          >
            <IconArrowLeft size={15} />
            <span>상품 상세 페이지로 돌아가기</span>
          </button>
        </div>
      </article>
    </div>
  );
}
