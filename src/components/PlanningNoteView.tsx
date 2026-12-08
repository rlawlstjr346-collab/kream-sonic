import { buildYoutubeEmbedUrl } from '../data/catalog';
import { NOTE_REFERENCE_MEDIA } from '../data/noteReference';
import { IconArrowLeft, IconArrowUpRight } from './Icons';

interface PlanningNoteViewProps {
  onBackToPdp: () => void;
}

export function PlanningNoteView({ onBackToPdp }: PlanningNoteViewProps) {
  const referenceEmbedSrc = buildYoutubeEmbedUrl(NOTE_REFERENCE_MEDIA.video.videoId, undefined, false);

  return (
    <div className="w-full bg-white">
      <article
        data-testid="planning-note-view"
        className="mx-auto w-full max-w-[820px] px-5 sm:px-8 pt-14 sm:pt-20 pb-28 sm:pb-36 text-[#262626] break-keep"
      >
        {/* Editorial Header */}
        <header
          className="pb-12 sm:pb-14 border-b"
          style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
        >
          <div className="font-mono-tech text-[13px] sm:text-[14px] font-bold tracking-[0.1em] uppercase text-[#666666]">
            CONCEPT NOTE
          </div>

          <h1
            className="mt-5 font-extrabold tracking-[-0.03em] leading-[1.28] text-[#111111]"
            style={{ fontSize: 'clamp(32px, 3.8vw, 44px)' }}
          >
            스펙 숫자만으로는 알 수 없는 소리와 차음을 상세페이지 안에서 바로 들려줍니다.
          </h1>

          <div className="mt-8 space-y-5 text-[18px] sm:text-[20.5px] leading-[1.8] text-[#2B2B2B]">
            <p>
              헤드폰과 이어폰은 KREAM 테크 카테고리에서 거래 빈도와 객단가가 가장 안정적으로 형성된 주력 상품군입니다. 하지만 현재 구매 페이지 하단의 상세 정보 영역을 열어 보면 상단 갤러리와 동일한 단품 사진 한두 장이 반복되거나 아예 비어 있는 경우가 대부분입니다.
            </p>
            <p>
              특히 검수 거래 특성상 단순 변심 반품이나 시착 후 교환이 불가능한 구조에서는, 구매자가 마지막 결제 버튼을 누르기 전 반드시 외부로 빠져나가 청음 리뷰를 찾아 헤매게 됩니다. SONIC.은 해외 오디오 시장에서 이미 검증된 머리 모형(바이노럴) 마이크 수음 테스트를 KREAM 상세페이지 안으로 그대로 가져와, 제품 탐색과 청감 확신이 한 화면 안에서 완결되도록 설계한 프로토타입입니다.
            </p>
          </div>
        </header>

        {/* 4 Substantive Editorial Sections */}
        <div className="mt-14 sm:mt-16 space-y-16 sm:space-y-20">
          {/* 01 */}
          <section data-note-section="01">
            <h2 className="text-[21px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              01 · -42dB 같은 숫자 스펙이 주지 못하는 구매 확신
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                제조사가 내세우는 &ldquo;최대 -42dB 노이즈캔슬링&rdquo;, &ldquo;8개 마이크 탑재&rdquo;, &ldquo;40mm 다이내믹 드라이버&rdquo; 같은 스펙 표는 고가의 헤드폰을 고르는 사용자에게 실질적인 판단 기준이 되지 못합니다. 소비자가 결제 직전 진짜로 확인하고 싶은 것은 출퇴근 지하철 출입문 앞에서 저주파 철로 굉음이 얼마나 먹먹함 없이 걷히는지, 주변음 허용을 켰을 때 내 목소리와 주변 안내방송이 기계음처럼 이질적으로 들리지 않는지, 음악의 보컬과 저역 밸런스가 취향에 맞는지입니다.
              </p>
              <p>
                지금의 상세페이지에는 이 핵심 질문에 답해 주는 장치가 비어 있습니다. 결과적으로 구매 의사가 가장 높은 시점에 사용자는 KREAM 앱을 잠시 닫고 유튜브로 이동해 &ldquo;WH-1000XM5 지하철 노캔&rdquo;, &ldquo;에어팟 맥스 실제 소음 차단&rdquo;을 검색합니다. 이탈한 트래픽 중 상당수는 외부 리뷰 하단의 최저가 링크나 타 커머스 광고로 분산되며, 플랫폼이 어렵게 데려온 고관여 구매자가 결제 직전에 유실됩니다.
              </p>
              <p>
                상세페이지 하단의 공백에 실제 지하철·대중교통 현장 바이노럴 수음 구간을 바로 배치하면 흐름이 완전히 바뀝니다. 사용자는 페이지를 떠나지 않고 이어폰만 낀 채 10초 안에 원음과 ANC 차단음의 차이를 직접 귀로 확인한 뒤, 우측 구매 버튼으로 곧장 의사를 결정할 수 있습니다.
              </p>
            </div>
          </section>

          {/* 02 */}
          <section
            data-note-section="02"
            className="pt-14 sm:pt-16 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <h2 className="text-[21px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              02 · 해외 오디오 시장에서 이미 검증된 머리 모형(바이노럴) 수음 방식
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                온라인에서 오디오 제품을 직접 들려주는 시도는 완전히 새로운 실험이 아닙니다. 미국의 대표 음향 커머스 Crutchfield는 온라인 구매자가 자신의 이어폰으로 모델별 음색 차이를 실시간 비교하는 SpeakerCompare를 운영하고 있으며, 유럽 최대 악기·오디오 커머스 Thomann과 영국 프로 오디오 리테일러 Studiocare, 글로벌 테크 매체 The Verge 등도 사람의 두상과 귓바퀴 구조를 정밀하게 본뜬 바이노럴 더미헤드(Neumann KU 100, 3Dio Free Space 등)로 실제 착용음을 수음해 제공하고 있습니다.
              </p>
              <p>
                이 방식의 가장 큰 강점은 플랫폼이 임의로 별점이나 순위를 매겨 특정 브랜드를 줄 세우지 않아도 된다는 점입니다. 리뷰어의 주관적인 형용사 대신, 동일한 현장 소음 속에서 헤드폰을 씌웠을 때 일어나는 물리적 차음과 음색 변화를 있는 그대로 들려줌으로써 브랜드와 구매자 모두가 납득할 수 있는 객관적 체감 기준을 만듭니다.
              </p>
            </div>

            {/* Verified Editorial Media Block: Real Dummy Head Photo + Overseas Retail Video */}
            <div className="mt-9 sm:mt-10 space-y-9">
              <figure>
                <div
                  className="overflow-hidden rounded-xl bg-[#F4F4F4] border"
                  style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
                >
                  <img
                    src={NOTE_REFERENCE_MEDIA.photo.imagePath}
                    alt={NOTE_REFERENCE_MEDIA.photo.alt}
                    data-testid="note-binaural-photo"
                    className="w-full aspect-[16/10] object-cover"
                    loading="eager"
                  />
                </div>
                <figcaption className="mt-3.5 text-[15px] leading-[1.65] text-[#595959]">
                  <span>{NOTE_REFERENCE_MEDIA.photo.caption}</span>{' '}
                  <a
                    href={NOTE_REFERENCE_MEDIA.photo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#333333] underline underline-offset-2 hover:text-[#111111]"
                  >
                    <span>{NOTE_REFERENCE_MEDIA.photo.credit}</span>
                    <IconArrowUpRight size={13} />
                  </a>
                </figcaption>
              </figure>

              <figure>
                <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-[#111111]">
                  <iframe
                    src={referenceEmbedSrc}
                    title={`${NOTE_REFERENCE_MEDIA.video.channel} — ${NOTE_REFERENCE_MEDIA.video.title}`}
                    data-testid="note-reference-youtube-iframe"
                    className="absolute inset-0 h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <figcaption className="mt-3.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 text-[15px] leading-[1.65] text-[#595959]">
                  <span>{NOTE_REFERENCE_MEDIA.video.caption}</span>
                  <a
                    href={NOTE_REFERENCE_MEDIA.video.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-0.5 text-[14px] font-medium text-[#333333] underline underline-offset-2 hover:text-[#111111]"
                  >
                    <span>YouTube</span>
                    <IconArrowUpRight size={13} />
                  </a>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* 03 */}
          <section
            data-note-section="03"
            className="pt-14 sm:pt-16 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <h2 className="text-[21px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              03 · 헤드폰 기업이 자체 바이럴에 쓰는 방식 — KREAM 공식 입점 브랜드 확대
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                글로벌 헤드폰 제조사들 역시 신제품을 출시할 때마다 가장 공을 들이는 마케팅 문법은 바로 청감 체험입니다. 지하철이나 기내 소음이 스위치를 켜는 순간 단번에 사라지는 15초 체감 클립, 바이노럴 마이크로 녹음한 입체 사운드 쇼케이스는 소니·애플·보스·젠하이저 같은 프리미엄 브랜드가 직접 제작비를 들여 자체 바이럴 캠페인에 투입하는 핵심 포맷입니다.
              </p>
              <p>
                프리미엄 오디오 브랜드가 일반 종합 오픈마켓 입점을 주저하는 이유는 명확합니다. 배너와 쿠폰, 최저가 가격 비교가 지배하는 화면에서는 수년간 축적한 어쿠스틱 엔지니어링과 브랜드 감도가 숫자 몇 줄 아래에 그대로 묻혀 버리기 때문입니다.
              </p>
              <p>
                반대로 KREAM이 제조사가 따로 비용을 들여 만들던 바이노럴 청감 쇼케이스를 상세페이지의 기본 경험으로 제공한다면 이야기가 달라집니다. 브랜드 입장에서는 제품의 사운드 경쟁력과 디자인 감도를 가장 정갈하게 전달할 수 있는 공식 무대가 열리게 되며, 이는 단순한 개인 간 리셀 중개를 넘어 글로벌 하이엔드 오디오 브랜드의 공식 스토어 입점과 신제품 단독 드롭을 끌어들이는 강력한 명분이 됩니다.
              </p>
            </div>
          </section>

          {/* 04 */}
          <section
            data-note-section="04"
            className="pt-14 sm:pt-16 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <h2 className="text-[21px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              04 · 1초 만에 체감되는 직관성 — SNS 숏폼 바이럴과 구매 전환의 연결
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                복잡한 주파수 응답 그래프는 오디오 마니아에게만 읽히지만, &ldquo;이어폰을 끼고 들어보세요&rdquo; 한 줄과 함께 달리는 지하철 소음이 1초 만에 정적으로 바뀌는 장면은 누구나 즉각 반응합니다. 별도의 긴 설명 없이도 감각적 쾌감을 전달하는 이 포맷은 인스타그램 릴스, 유튜브 쇼츠, 틱톡 등 숏폼 피드에서 저장과 공유가 가장 활발하게 일어나는 검증된 바이럴 소재입니다.
              </p>
              <p>
                더 중요한 지점은 바이럴 이후의 착륙 경험입니다. 지금까지는 SNS 숏폼에서 특정 헤드폰의 노이즈캔슬링에 매료되어 유입된 사용자조차 막상 쇼핑몰 상세페이지에 들어오면 정적인 상품 사진만 마주하고 흥미가 식어 다시 리뷰 채널로 이탈했습니다.
              </p>
              <p>
                SNS 숏폼에서 화제가 된 바로 그 현장 바이노럴 청감 경험을 KREAM 상세페이지 안에 일관되게 연결해 두면, 외부 유입 사용자가 타 채널로 재이탈하지 않고 곧바로 관심 모델의 차음력을 다시 확인한 뒤 구매로 전환하는 선순환이 만들어집니다. SONIC.은 헤드폰 상세페이지가 단순한 거래 정보 표를 넘어, 오디오 탐색의 출발점이자 종착점이 되는 구조를 제안합니다.
              </p>
            </div>
          </section>
        </div>

        {/* Bottom Return Navigation */}
        <div
          className="mt-16 sm:mt-20 pt-10 border-t"
          style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
        >
          <button
            type="button"
            onClick={onBackToPdp}
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#222222] hover:text-[#EF6253] transition-colors cursor-pointer"
          >
            <IconArrowLeft size={16} />
            <span>상품 상세 페이지로 돌아가기</span>
          </button>
        </div>
      </article>
    </div>
  );
}
