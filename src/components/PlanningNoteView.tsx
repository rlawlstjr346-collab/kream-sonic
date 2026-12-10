import { useEffect } from 'react';
import { AUDIO_CATEGORIES, buildYoutubeEmbedUrl } from '../data/catalog';
import { NOTE_REFERENCE_MEDIA } from '../data/noteReference';
import type { SkuId } from '../types/sonic';
import { IconArrowUpRight } from './Icons';

interface PlanningNoteViewProps {
  onSelectCategorySku: (skuId: SkuId) => void;
}

export function PlanningNoteView({ onSelectCategorySku }: PlanningNoteViewProps) {
  const referenceEmbedSrc = buildYoutubeEmbedUrl(NOTE_REFERENCE_MEDIA.video.videoId, undefined, false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, []);

  return (
    <div className="w-full bg-white">
      <article
        data-testid="planning-note-view"
        className="mx-auto w-full max-w-[820px] px-5 sm:px-8 pt-16 sm:pt-24 pb-28 sm:pb-36 scroll-mt-[72px] text-[#262626] break-keep"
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
            스펙 숫자 너머의 실체감 정보로 소비자가 KREAM TECH에 머물고 구매할 이유를 만듭니다.
          </h1>

          <div className="mt-8 space-y-5 text-[18px] sm:text-[20px] leading-[1.8] text-[#2B2B2B]">
            <p>
              소비자는 고가의 테크 기기를 구매하기 전 반드시 실사용 후기와 실제 성능을 찾아보지만, 흰 배경 단품 사진과 시세표만으로는 구매 직전 유저의 외부 이탈을 막을 수 없습니다.
            </p>
            <p>
              정적인 상품란을 소비자와 상호작용하는 실체감 공간으로 바꿔 헤드폰·이어폰의 소음 차단부터 스피커·오디오 셋업의 공간 울림까지 직관적으로 들려주는 서비스를 제공해야{' '}
              <strong className="font-bold text-[#111111]">
                소비자들이 의식적으로 KREAM에 들어오고, 플랫폼 안에 머물며 실제 판매까지 이어지는 구조
              </strong>
              를 만들 수 있습니다.
            </p>
          </div>
        </header>

        {/* 4 Substantive Editorial Sections */}
        <div className="mt-14 sm:mt-16 space-y-16 sm:space-y-20">
          {/* 01 */}
          <section data-note-section="01">
            <h2 className="text-[22px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              01 · 기업의 객관성 부담을 넘어 — 소비자가 &lsquo;의식적으로&rsquo; KREAM을 찾고 구매하게 만드는 힘
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                기업과 플랫폼 입장에서 기기의 실성능과 체감 정보를 직접 제공하는 일은 측정 객관성이나 입점 브랜드와의 관계 면에서 분명 부담스러울 수 있습니다. 특정 모델에 임의의 점수를 매기거나 주관적 표현으로 순위를 세우는 순간, 브랜드와 소비자 모두에게 공정성 논란이 생기기 때문입니다.
              </p>
              <p>
                그럼에도 브랜드 우열을 점수로 줄 세우지 않는{' '}
                <strong className="font-bold text-[#111111]">
                  표준화된 중립적 실체감 서비스를 상품란 안에서 제공해야만 소비자들이 단순 가격 비교를 넘어 의식적으로 KREAM을 찾아 들어오게 됩니다.
                </strong>{' '}
                검수 거래 특성상 단순 변심 반품이나 시착 후 교환이 불가능한 구조에서, 외부 리뷰 채널로 빠져나가던 소비자를 상품란 안에 단단히 붙잡아 두는 경험이야말로{' '}
                <strong className="font-bold text-[#111111]">
                  구매 확신과 실제 판매 전환을 이끌어 내는 핵심 동력
                </strong>
                입니다.
              </p>
              <p>
                제조사가 내세우는 &ldquo;-42dB 노이즈캔슬링&rdquo;이나 출력 와트 같은 스펙 표를 나열하는 대신, 동일한 현장 소음과 룸 환경에서 녹음된 실제 사운드 변화를 있는 그대로 들려줌으로써 판단의 주체를 소비자의 귀로 되돌려 줍니다.
              </p>
            </div>
          </section>

          {/* 02 */}
          <section
            data-note-section="02"
            className="pt-14 sm:pt-16 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <h2 className="text-[22px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              02 · 국내외에서 이미 검증된 현장 수음 — 헤드폰·이어폰부터 오디오 셋업까지
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                당장 모든 매물을 직접 녹음·녹화하기 전 단계로서, 이미 해외 전문 음향 플랫폼과 글로벌 매체·계측 리뷰에서 활용 중인 바이노럴·룸 스테레오 수음 레퍼런스를 KREAM 주력 오디오 매물에 연결했습니다.
              </p>
              <p>
                출퇴근 지하철과 도심 환경에서의 헤드폰·이어폰 노이즈캔슬링 체감뿐 아니라, 데스크와 거실에 놓는 홈 스피커가 실제 방 안에서 만들어 내는 저음 양감과 공간 울림까지 이어폰 하나로 가늠할 수 있습니다.
              </p>
            </div>

            {/* Verified Editorial Media Block: Real Dummy Head Photo + Official Manufacturer Binaural Video */}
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
            <h2 className="text-[22px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              03 · 제조사가 직접 쓰는 자체 바이럴 문법 — 공식 입점 브랜드 확대
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                글로벌 오디오 기업과 공식 스토어들 역시 신제품마다 바이노럴 수음과 공간 체감 영상으로 자체 바이럴을 진행하고 있습니다. 소음 차단 순간을 들려주는 체감 클립이나 스튜디오 실수음 비교는 하이엔드 음향 브랜드가 제품 본연의 경쟁력을 가장 정직하게 드러내는 공식 마케팅 문법입니다.
              </p>
              <p>
                최저가 경쟁과 쿠폰 배너만 남는 일반 오픈마켓에서는 브랜드가 수년간 쌓아 올린 어쿠스틱 엔지니어링과 감도가 가격표 아래 묻혀 버립니다. 반면 KREAM이 이러한 고감도 청감 쇼케이스를 상품란 기본 경험으로 제공할수록, 글로벌 음향 브랜드의 공식 입점과 신제품 단독 드롭 역시 자연스럽게 확대될 것입니다.
              </p>
            </div>
          </section>

          {/* 04 */}
          <section
            data-note-section="04"
            className="pt-14 sm:pt-16 border-t"
            style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
          >
            <h2 className="text-[22px] sm:text-[25px] font-bold tracking-[-0.025em] leading-[1.38] text-[#111111]">
              04 · SNS 숏폼 확산력과 &lsquo;체감 영상을 보러 KREAM에 들어오는&rsquo; 역유입 구조
            </h2>
            <div className="mt-5 space-y-5 text-[17px] sm:text-[19px] leading-[1.85] text-[#262626]">
              <p>
                &ldquo;이어폰을 끼고 들어보세요&rdquo; 한 줄로 직관적으로 전달되는 포맷은 릴스·쇼츠 바이럴에 가장 유리합니다. 복잡한 그래프나 긴 설명 없이도 1초 만에 차음과 공간 울림의 차이를 체감하게 만드는 콘텐츠는 저장과 공유가 가장 활발하게 일어나는 소재입니다.
              </p>
              <p>
                시세만 보고 외부 유튜브로 이탈하던 기존 흐름을 뒤집어, 실제 수음과 오디오 셋업 체감 영상을 보려고 KREAM에 먼저 유입되어 구매·입찰까지 이어지는 구조를 지향합니다. 아래 버튼에서 카테고리별 실수음 상품란을 바로 확인할 수 있습니다.
              </p>
            </div>
          </section>
        </div>

        {/* Bottom Category Experience Navigation Buttons */}
        <div
          className="mt-16 sm:mt-20 pt-10 border-t"
          style={{ borderColor: 'rgba(0, 0, 0, 0.08)' }}
        >
          <div className="flex flex-wrap items-center gap-3">
            {AUDIO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-note-category-cta={cat.id}
                onClick={() => onSelectCategorySku(cat.defaultSkuId)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#222222]/15 bg-white px-5 h-[46px] text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#222222] hover:text-white hover:border-[#222222] cursor-pointer"
              >
                <span>{cat.ctaLabel}</span>
                <IconArrowUpRight size={15} />
              </button>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
