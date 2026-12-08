# KREAM `SONIC.` 1단계 실측 벤치마크 & 아키텍처 설계서

> **문서 성격**: 읽기 전용 1단계 실측 조사 및 설계 명세서 (앱 코드 작성 전 기준선)  
> **작업 경로 / 예정 포트**: `/home/rlawlstjr346/kream-sonic` (향후 포트 `3050`, 타 프로젝트 격리)  
> **실측 일시 및 방법**: 2026-12-08 · Playwright 실브라우저(`1440×900` 데스크톱 / `390×844` 모바일, 일반 Chrome/Safari UA) 라이브 DOM·CSS 추출 + 공개 HATS 음향 계측 리포트(RTINGS, SoundGuys, Crutchfield, LoudnWireless, Teenage Engineering) 교차 검증

---

## 1. KREAM 테크(헤드폰) 실제 PDP & 타겟 4종 SKU 실측

### 1.1 타겟 4종 SKU 실존 검증 결과 (`kream.co.kr` 라이브 실측)

일반 데스크톱 Chrome User-Agent로 `https://kream.co.kr/search` 및 각 `/products/<id>`에 직접 접속해 `JSON-LD(schema.org/Product)`, `og:title`, 실제 DOM 텍스트를 전수 검증했다. 추측 ID는 0건이다.

| # | 타겟 슬롯 | 실존 ID (`kream.co.kr`) | 유형 | 실측 국문 상품명 | 실측 영문 상품명 | 모델번호 (SKU) | 발매일 | 발매가 | 실측 현재가 (할인) | 거래 / 리뷰 / 관심 | 비고 (대체·비교 실측) |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- | :-: | --: | --: | :--- | :--- |
| **1** | **Apple AirPods Max (USB-C)** | [`/products/348143`](https://kream.co.kr/products/348143) | C2C 검수 | 애플 에어팟 맥스 USB C 미드나이트 (국내 정식 발매 제품) | Apple AirPods Max USB C Midnight (Korean Ver.) | `MWW43KH/A` | `24/09/20` | `769,000원` | `498,000원` (`35%`) | 거래 `4.9만` · 리뷰 `226` (스타일 `208`/일반 `18`) · 관심 `6,771` | 최다 거래 대표 SKU (스타라이트 `/348144`, 맥스2 `/836417` 별도 실존) |
| **2** | **Sony WH-1000XM6** | [`/products/539228`](https://kream.co.kr/products/539228) | C2C 검수 | 소니 WH-1000XM6 블랙 (국내 정식 발매 제품) | Sony WH-1000XM6 Black (Korean Ver.) | `WH-1000XM6/BM` | `25/06/18` | `619,000원` | `415,000원` (`32%`) | 거래 `462` · 리뷰 `6` · 관심 `950` (트렌딩 Top 100) | **XM6 정식 등록 확인** (실버 `/539230` 거래 `551`, 공식 스토어 `/533625` 병존 · 전작 XM5 `/62649`·`/62650` 거래 `5,071`/`7,930`) |
| **3** | **Bose QuietComfort Ultra Headphones** | [`/products/699225`](https://kream.co.kr/products/699225) | 브랜드 직배송 | 보스 QC 울트라 헤드폰 샌드스톤 | BOSE QuietComfort Ultra Headphones Sandstone | `880066-0300` | 미기재 | `499,000원` (공식가) | `499,000원` (무료배송) | 관심 `2` (블랙 `/699227` `880066-0100` 관심 `11`·리뷰 `1`·일시품절) | BOSE 공식 입점 브랜드배송형 PDP (콜라보 2세대 `/1109723` 톰브라운 에디션 별도 실존) |
| **4** | **하이엔드 입점 확장: Bang & Olufsen Beoplay H100** | [`/products/508272`](https://kream.co.kr/products/508272) | C2C 검수 | 뱅 앤 올룹슨 베오플레이 H100 인피니트 블랙 (국내 정식 발매 제품) | Bang & Olufsen Beoplay H100 Infinite Black (Korean Ver.) | 카탈로그 미기재 *(공식 `1200060`)* | 미기재 | `2,190,000원` | `2,500,000원` | 거래 `1` · 관심 `37` (GD 에디션 `/779155` 거래 `51`·관심 `829`) | **H100 실존 확정** · 반면 `Bowers & Wilkins Px8`은 KREAM 카탈로그 **미등록(검색 0건)** 실측 확인 |

> **실측 시사점 (입점 전략 근거)**:
> - **B&W Px8 미등록 / B&O H100 극소수 거래(`거래 1`, 상세 정보 완전 공백)**: 하이엔드 오디오 브랜드의 KREAM 내 공식 브랜드 쇼룸 부재가 데이터로 입증됨.
> - **BOSE 공식 입점형(`/699225`) vs C2C 검수형(`/348143`, `/539228`) 공존**: `SONIC.`은 C2C 리셀 매물과 공식 브랜드 직배송 PDP 모두에 동일한 규격으로 매립 가능해야 함.

---

### 1.2 실제 KREAM 헤드폰 PDP DOM / CSS 정밀 실측 (`1440×900` & `390×844`)

기준 측정 대상: `https://kream.co.kr/products/348143` (Playwright `getComputedStyle` + `getBoundingClientRect` + 스크린샷 육안 검수 완료)

#### A. 레이아웃 & 그리드 규격
| 영역 / 셀렉터 | 실측 DOM / CSS 값 | 비고 |
| :--- | :--- | :--- |
| **전역 헤더** (`.header.fixed`) | `height: 86px`, `width: 100%`, `bg: #FFFFFF`, `position: fixed; top: 0` | 상단 유틸(`고객센터·마이페이지·관심·알림·로그인`) + GNB(`HOME · STYLE · SHOP`) |
| **메인 컨테이너** (`.product-detail-container`) | `max-width: 1280px`, `margin: 0 auto` (`1440px` 기준 좌우 `80px`) | 2단 비대칭 플렉스(`.product-detail-container__content`, `display: flex`) |
| **좌측 스크롤 컬럼** (`.product-detail-left-section`) | `width: 760px`, `padding: 0 40px 24px` → **내부 콘텐츠 유효 폭 `680px`** | 메인 이미지 슬라이더(`680×680`), 썸네일 바(`h: 60px`), Sticky 탭바, 리뷰, 브랜드, **상세 정보**, 추천 |
| **우측 고정 컬럼** (`.product-right-section`) | `width: 520px`, `padding: 0 40px` → **내부 콘텐츠 유효 폭 `440px`** | 브레드크럼, 가격/할인율, 국/영문명, 별점, CTA(`판매`/`구매하기`), 정품보증·배송·모델번호 카드, 체결 시세 |
| **푸터** (`.footer__inner`) | `max-width: 1200px`, `border-top: 1px solid rgba(0, 0, 0, 0.06)` | KREAM 표준 하단 정책 영역 |

#### B. 컬러 · 표면 · `1px` 구분선 토큰
| 역할 | 실측 CSS 값 | Hex 근사 / 출현 빈도 | 사용처 |
| :--- | :--- | :--- | :--- |
| **메인 캔버스 배경** | `rgb(255, 255, 255)` | `#FFFFFF` | 페이지 전체 배경, 헤더, Sticky 탭바 배경 |
| **서브 서피스 / 칩** | `rgb(244, 244, 244)` | `#F4F4F4` (36회 최다) | 보조 카드, 썸네일 배경, 필터/태그 칩, 옵션 박스 |
| **섹션 구분 밴드** | `rgb(240, 240, 240)` | `#F0F0F0` (`height: 8px`) | 모바일/섹션 간 8px 수평 디바이더(`.divider`) |
| **핵심 `1px` 헤어라인** | `1px solid rgba(0, 0, 0, 0.06)` | `~#F0F0F0` (8개 주요 경계) | 스펙 요약 박스 외곽선, 행 구분선, 탭바 하단, 푸터 상단 |
| **보조 `1px` 테두리** | `rgba(0, 0, 0, 0.04)` / `#EBEBEB` | 미세 구분선 | 안내 배너(`.notice-wrapper`), 썸네일 테두리 |
| **Primary Ink** | `rgb(34, 34, 34)` | `#222222` | 상품 국문명, 가격, 섹션 제목, 활성 탭, 다크 필(`419명이 보고 있어요`) |
| **Secondary Ink** | `rgb(120, 120, 120)` | `#787878` | 영문 상품명(`Apple AirPods Max...`), 보조 설명 |
| **Muted Ink** | `rgb(144, 144, 144)` | `#909090` | 메타 라벨(`모델번호`, `발매일`, `발매가`, `색상`), 배송 서브 텍스트 |
| **Primary CTA / 할인 Accent** | `rgb(239, 98, 83)` | `#EF6253` | `구매하기` 버튼(`height: 52px`, `border-radius: 10px`), 할인율(`35%`), 상승 시세(`▲`) |

#### C. 타이포그래피 규격
- **Font Family**: `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, "Noto Sans KR", sans-serif`
- **즉시구매가**: `24px~28px`, `font-weight: 700`, `#222222`, `tabular-nums` (좌측 할인율 `35%` 동일 크기 `#EF6253`)
- **국문 상품명**: `15px`, `line-height: 18px`, `font-weight: 400`, `#222222`
- **영문 상품명**: `13px`, `line-height: 15.6px`, `font-weight: 400`, `#787878`
- **메타데이터 (`모델번호`/`발매가` 등)**: `13px`, `line-height: 15.6px`, 라벨 `#909090` / 값 `#222222`
- **좌측 섹션 헤딩 (`스타일 리뷰`, `상세 정보`, `함께 본 상품`)**: PC `18px` / Mobile `16px`, `font-weight: 600`, `#222222`, `padding: 40px 0 12px`

#### D. `상품 | 리뷰 | 상세 | 추천` 탭바 & 비어 있는 `상세 정보` 실측
1. **Sticky 탭바 (`.product-tabbar.product-tabbar--visible`)**:
   - **Desktop (`1440px`)**: 좌측 컬럼 상단(`top: 86px`, `left: 80px`, `width: 760px`, `height: 45px`, `position: sticky`)에 스크롤 시 노출. 우측에 상품 정보가 고정되어 있으므로 **`리뷰 226` | `상세` | `추천`** 3탭 구성.
   - **Mobile (`390px`)**: 전체 폭 `390px`에 **`상품` | `리뷰` | `상세` | `추천`** 4탭 구성(`.product-tabbar__item` × 4).
   - **활성 인디케이터**: `.product-tabbar__indicator` — 높이 **`2px`**, 색상 **`#222222` (`rgb(34, 34, 34)`)** 하단 밑줄.
2. **비어 있는 `상세 정보` 슬롯의 결정적 결핍 실측**:
   - DOM 앵커: `data-sdui-id="product_detail-detail"`, 유효 폭 **`680px`**, 헤딩 `상세 정보`(`18px / 600`, `padding: 40px 0 12px`).
   - **`/products/348143` (AirPods Max) & `/products/539228` (WH-1000XM6)**: `상세 정보` 아래 **음향 스펙·ANC 설명·사운드 체험이 단 1줄도 없이, 상단 갤러리와 동일한 흰 배경 누끼 PNG 2장(`680×680`)만 재출력**된 뒤 곧바로 `상품 추가 정보` / `취소 및 반품 안내` 아코디언으로 종료됨.
   - **`/products/508272` (Beoplay H100)**: `상세 정보` 섹션 자체가 **완전 공백(0px)**으로 `브랜드` 카드 직후 `상품 추가 정보`로 점프.
   - **결론**: 좌측 `680px` 컬럼의 `상세` 탭 직하단 영역은 기존 거래 UI(우측 `440px` 고정 구매/입찰 컬럼)를 `1px`도 건드리지 않고 **`SONIC.` 인터랙티브 HATS 청감 모듈**을 네이티브 매립할 수 있는 완벽한 공백 슬롯이다.

---

## 2. 해외 HATS·바이노럴 오디오 웹 플레이어 UX & 실측 감쇄 특성

### 2.1 해외 레퍼런스 4종 실측 벤치마크

| 레퍼런스 | 실측 URL / 확인 항목 | 핵심 UX · 엔지니어링 패턴 | `SONIC.` 이식 포인트 |
| :--- | :--- | :--- | :--- |
| **Crutchfield `SpeakerCompare`** | `crutchfield.com/speakercompare/default.aspx` (Live 200) | ① 청취 전 **사용 중인 재생 헤드폰 선택/캘리브레이션** 선행 (`Start by entering your headphones*`)<br>② **정직한 물리 한계 고지**: *"실제 공간 소리를 100% 재현할 수는 없지만, 브랜드·모델 간 유의미한 음색·특성 차이를 비교해 확신 있게 선택하도록 돕는다"*<br>③ 3~4개 모델 **무중단 실시간 A/B 스위칭** + `Reference Listening Kit`(DT 770 Pro + iFi GO Link) 대여 프로그램으로 신뢰 극대화 | ① 재생 기기 특성 한계 및 이어폰/헤드폰 착용 권장 상시 고지<br>② **트랙 중단 없는 20ms 등전력 즉각 모드 전환**<br>③ 상용 단계 공인 HATS 랩 원음 연동 스토리텔링 |
| **RTINGS & SoundGuys** | `rtings.com/headphones/reviews/...` (Live DOM), SoundGuys Lab | ① **표준 3대역 분리 계측**: `Bass (20–250 Hz)`, `Mid (250 Hz–2 kHz)`, `Treble (2–20 kHz)` + `Overall Attenuation (dB)`<br>② **패시브(`ANC OFF`) vs 액티브(`ANC ON`) 분리**: 물리 밀폐 차음(주로 2kHz+ 고역)과 능동 역위상 감쇄(주로 20~1kHz 저·중역)를 분리 해석<br>③ **Common Scenarios 오디오 샘플**: `Airplane`(기내), `Office/Cafe`(카페/오피스), `Street/Transit`(도심/지하철) 실환경 녹음 제공 *(단, RTINGS는 현재 유료 페이월 `$2.65/mo` 잠금)* | ① **3대역(`LOW 20-250Hz` / `MID 250-2kHz` / `HIGH 2kHz+`) 실시간 감쇄 미터** 표준 채택<br>② **3환경(지하철·카페·기내) + 음악 루프** 시나리오 구성<br>③ KREAM PDP 내 무료·무로그인 즉시 청감 제공으로 페이월 장벽 돌파 |
| **LoudnWireless `Sound Samples`** | `loudnwireless.com/soundsamples` (Live 200) | ① **명확한 면책 고지**: *"실물 청취를 대체하지 않으며, 표준화 바이노럴 마이크 캡처를 동일 음량으로 매칭해 **상대 비교(Relative Comparison) 전용**으로 제공"*<br>② **청취 환경 가이드**: `Recommended for comparing on Desktop PCs` + 레퍼런스 헤드폰 권장<br>③ `Product A vs B` 비교와 `ANC Samples` / `Mic Samples` / `Transparency` 모드 분리 | ① **"본 청감은 `ANC OFF` 대비 상대 감쇄 경향 확인용이며, 사용자의 재생 기기·착용 밀폐도에 따라 실제 체감과 다를 수 있음"** 고지 UI 내재화<br>② 절대 음질/우열 판정 대신 **동일 기기 내 3모드(`OFF`/`ON`/`주변음`) 상대 비교** 중심 설계 |
| **Teenage Engineering** | `teenage.engineering` & `/products/tp-7` (Live CSS 추출) | ① **실측 CSS 토큰**: `--te-white: #f5f5f5`, `--te-black: #0f0e12`, `--te-grey-100(#e5e5e5)`~`1000(#272727)`, `--te-orange: #f05a24`, `--te-blue: #0071bb`<br>② **물리 하드웨어 키캡**: 표면 `#D3D4D7`, 비례 라운드 `8.67px` (데스크톱 마이크로키 `0px`), 평상시 입체 베벨 그림자(`0 2px 8px rgba(0,0,0,0.5)`) → 눌림/전환 시 `box-shadow: none; transform: translateY(0)`<br>③ **절제된 물리 모션**: `transition: box-shadow 0.2s, transform 0.2s ease-out` (장식 바운스 0%) | ① KREAM의 미니멀 `#FFFFFF`/`#F4F4F4` 캔버스 위 **`SONIC.` 음향 데크**에만 정밀 하드웨어 토글(음각 트랙 + 미세 1px 하이라이트 베벨 + 160ms 물리 눌림 감속) 적용<br>② TE 오렌지 계열을 KREAM 브랜드 포인트 **`#EF6253`**로 통일해 이질감 0% 달성 |

---

### 2.2 타겟 4종 HATS 실측 기반 3대역 정량 감쇄 프로파일

> **데이터 출처 및 투명성 고지**:
> - **AirPods Max / Sony WH-1000XM6 / Bose QuietComfort Ultra**: RTINGS 공식 HATS(`Brüel & Kjær / HMS`) `Noise Isolation - Full Range` 실측 dB 수치(ANC ON 총 감쇄) 및 SoundGuys 패시브 밀폐 특성 리포트 기반.
> - **Bang & Olufsen Beoplay H100**: 2026-12 기준 RTINGS·SoundGuys 정식 벤치 미등재 상태임을 명시한다. 본 설계에서는 **전작 Beoplay H95 RTINGS/HeadphoneCheck 계측 기준선 + H100 10-마이크(4 Feedforward + 2 Analog Feedback) 아키텍처·양가죽 밀폐 컵 실사용/리뷰 컨센서스 기반의 초기 추정 커브(`Estimated Profile`)**로 표기하며, 상용 단계에서 공인 HATS 실측 WAV 교체 대상 1순위로 관리한다.

#### 대역별 감쇄량 (`ANC OFF` 패시브 밀폐 vs `ANC ON` 총 감쇄) & `Transparency` 성향

*(단위: dB, 음수 절대값이 클수록 외부 소음 감쇄량이 큼 · `Δ Active` = `ANC ON` − `ANC OFF`)*

| 모델명 (KREAM ID) | 데이터 등급 | 모드 | **Low (20–250 Hz)** *(지하철·엔진 저역)* | **Mid (250 Hz–2 kHz)** *(카페 말소리·실내)* | **High (2 kHz–20 kHz)** *(고음 마찰·식기·치찰)* | **Overall (전대역)** | **Transparency (주변음 투과) 성향** |
| :--- | :---: | :--- | --: | --: | --: | --: | :--- |
| **Apple AirPods Max (USB-C)**<br>`/products/348143` | RTINGS 실측 | `ANC OFF` (패시브) | `-3.5 dB` | `-12.0 dB` | `-26.5 dB` | `-14.0 dB` | **업계 최상위 자연스러움 · 초저폐색감(Occlusion 최소)**<br>투과 응답 평탄(`±1.5 dB`), 자가 발성 먹먹함 최소, 공간감 보존 |
| | | **`ANC ON` (총 감쇄)** | **`-19.5 dB`** *(실측 -19.54)* | **`-30.6 dB`** *(실측 -30.62)* | **`-29.0 dB`** *(실측 -28.95)* | **`-26.1 dB`** *(실측 -26.06)* | |
| **Sony WH-1000XM6**<br>`/products/539228` | RTINGS 실측 | `ANC OFF` (패시브) | `-3.0 dB` | `-13.5 dB` | `-29.0 dB` | `-15.2 dB` | **실용형 앰비언트(Ambient Sound) · 중저역 약간의 폐색감**<br>고역 말소리 명료도 양호하나 물리 밀폐가 타이트해 미세한 박스감 잔존 |
| *(참고: XM5 `-25.81 dB`)* | *(QN3 12-Mic)* | **`ANC ON` (총 감쇄)** | **`-20.1 dB`** *(실측 -20.10)* | **`-32.3 dB`** *(실측 -32.30)* | **`-34.2 dB`** *(실측 -34.19)* | **`-28.4 dB`** *(실측 -28.40)* | |
| **Bose QuietComfort Ultra**<br>`/products/699225` | RTINGS 실측 | `ANC OFF` (패시브)* | `-3.5 dB` | `-11.5 dB` | `-27.5 dB` | `-14.2 dB` | **Aware + ActiveSense · 돌발 고음 동적 억제**<br>대화 대역 명료하나 디지털 프로세싱 질감 소폭 존재, 중간 수준 폐색감 |
| *(*기기자체 OFF 없음·전원차단 기준)* | *(CustomTune)* | **`ANC ON` (총 감쇄)** | **`-20.8 dB`** *(실측 -20.79)* | **`-29.8 dB`** *(실측 -29.81)* | **`-31.4 dB`** *(실측 -31.42)* | **`-27.0 dB`** *(실측 -27.00)* | |
| **B&O Beoplay H100**<br>`/products/508272` | **추정 프로파일** *(H95+10Mic 리뷰 기반)* | `ANC OFF` (패시브) | `-4.5 dB` | `-14.0 dB` | `-29.5 dB` | `-16.0 dB` | **TrueTransparency™ · 매우 낮은 폐색감 + 햅틱 다이얼**<br>고밀도 양가죽 컵임에도 10-Mic 보정으로 AirPods Max급 자연스러운 개방감 |
| | *(공인 HATS 교체 예정)* | **`ANC ON` (총 감쇄)** | **`-18.5 dB`** *(추정)* | **`-28.5 dB`** *(추정)* | **`-31.0 dB`** *(추정)* | **`-25.8 dB`** *(추정)* | *(이압감·먹먹함 최소화된 자연 정숙 지향)* |

> **오프라인 FIR 모델링 핵심 물리 법칙**:
> 1. **저역(`20–250 Hz`)**: 모든 오버이어 헤드폰은 물리 패시브 차음이 `-3 ~ -4.5 dB`로 매우 약하며, `ANC ON` 시 능동 역위상으로 **`-15 ~ -17.5 dB` 추가 급강하**하는 것이 체감의 핵심이다.
> 2. **중역(`250 Hz–2 kHz`)**: 카페 말소리·오피스 소음 영역으로, 패시브 `-11.5 ~ -14 dB`에서 `ANC ON` 시 **`-28.5 ~ -32.3 dB`**까지 억제된다(특히 WH-1000XM6의 중역 억제 개선과 AirPods Max의 균형 감쇄가 특징).
> 3. **고역(`2 kHz+`)**: 파장이 짧아 ANC 전자 연산보다 **이어컵 밀폐·패드 소재(메모리폼/양가죽)의 패시브 차음(`-26.5 ~ -29.5 dB`)**이 지배적이다. 따라서 `ANC OFF` 상태에서도 고역은 크게 깎여 들려야 진짜 헤드폰 착용감(귀마개 효과)이 재현된다.
> 4. **Transparency 모드**: `ANC OFF`의 먹먹한 패시브 감쇄를 마이크로 되살려 **외부음 0 dB 원음 근처로 복원**하되, 모델별 고유 착색(AirPods Max/H100의 평탄 개방감 vs Bose의 중역 강조·고역 리미팅 vs Sony의 약한 400~800Hz 박스 공명)을 FIR 커브로 정밀 반영한다.

---

## 3. `SONIC.` KREAM PDP 매립형 화면 & 무서버 FIR 오디오 파이프라인 설계안

### 3.1 무서버 오프라인 FIR 오디오 파이프라인 (Fake Runtime EQ 완전 배제)

브라우저 런타임에서 `BiquadFilterNode` 1~2개로 소리를 뭉개는 가짜 효과를 전면 배제한다. 모든 오디오 변환은 **빌드 전 오프라인 DSP 단계(Python `scipy.signal.firwin2` + `fftconvolve`)**에서 선형위상(Linear-Phase) FIR 필터로 사전 베이크(Pre-baked)하여 정적 `.wav` 에셋으로 탑재한다.

#### A. 오프라인 사전 베이크(Offline FIR Baking) & 에셋 계약
```text
[100% CC0 Stereo Raw Master Loops (44.1kHz, 16-bit PCM, Exact Loop Length = 12.000s / 529,200 samples)]
  ├── scene_subway.wav  (지하철 저역 60~180Hz 진동 + 레일 마찰 + 안내방송 중역)
  ├── scene_cafe.wav    (카페 300~2.5kHz 대화 웅성거림 + 에스프레소 스팀/식기 고역)
  ├── scene_cabin.wav   (기내 80~250Hz 터빈 드론 + 공조 히스)
  └── music_stem.wav    (CC0/자체 합성 레퍼런스 어쿠스틱·일렉트로닉 루프, 선택적 동시 믹스 -14 LUFS)
           │
           ▼  [Offline Python DSP Pipeline: 4097-tap Linear-Phase FIR Convolution]
              • 각 SKU별 1/3 옥타브(31-band) HATS 실측/추정 감쇄 커브 보간
              • 패시브(ANC OFF) / 액티브(ANC ON) / 투과(Transparency) 3종 FIR 커널 생성
              • 제로-위상(Zero-Phase / Linear-Phase group-delay compensation) 정렬 + 원형 컨볼루션(Circular Convolution)으로 루프 경계 클릭(Seam) 0ms 보장
              • 동일 샘플 수(529,200 samples) & 동일 RMS 기준선 정규화(-16 LUFS for Raw)
           │
           ▼  [Static Public Asset Contract — Drop-in Lab WAV Ready]
public/audio/hats/{skuId}/{sceneId}/
  ├── anc_off.wav        (패시브 밀폐 착용 기준선)
  ├── anc_on.wav         (패시브 + 능동 ANC 총 감쇄)
  └── transparency.wav   (주변음 투과 모드)
```

> **상용 운영 시 공인 HATS 랩 실녹음 직교체(Zero-Code Drop-in) 구조**:
> - 에셋 매니페스트(`src/data/hats-manifest.ts`)에 `sourceType: 'offline_fir_baked' | 'certified_hats_recording'` 및 `labMeta`(`rig: 'B&K 5128' | 'GRAS 45CA'`, `measuredAt`, `firmwareVersion`) 필드를 표준화한다.
> - 상용화 시 공인 음향 랩에서 녹음한 동일 길이·위상 정렬 `.wav` 3개 파일을 `public/audio/hats/{skuId}/{sceneId}/` 경로에 덮어쓰기만 하면 **프론트엔드 오디오 엔진 코드 변경 0줄**로 즉시 실녹음 서비스로 전환된다.

#### B. 브라우저 Web Audio API 3모드 동시 루프 & 20ms 등전력 크로스페이드 구조

```text
                        ┌─► [AudioBufferSourceNode: anc_off] ──────┬─► [AnalyserNode: REF (Baseline)] ──┐
                        │                                          └─► [GainNode: g_off]  ──┐           │
[AudioContext]          ├─► [AudioBufferSourceNode: anc_on] ───────┬─► [AnalyserNode: ON]   │           ├──► [3-Band ΔdB Engine]
(start(t0 = now+0.05)) ─┤                                          └─► [GainNode: g_on]   ──┼─► [Master]│    (Low / Mid / High
                        ├─► [AudioBufferSourceNode: transparency] ─┬─► [AnalyserNode: TR]   │    Gain   │     vs ANC OFF Baseline)
                        │                                          └─► [GainNode: g_tr]   ──┘      │    │
                        └─► [AudioBufferSourceNode: music_stem (옵션)] ─► [GainNode: g_mus] ───────┘    ▼
                                                                                                [destination]
```

| 오디오 엔진 요소 | 기술 명세 | 기대 효과 및 결함 방지 |
| :--- | :--- | :--- |
| **3모드 동시 루프** | 3개 `AudioBufferSourceNode`(`loop = true`)를 단일 기준 시각 `t0 = ctx.currentTime + 0.05`에 동시 `start(t0)` | 모드 전환 시 디코딩/탐색 지연 `0ms`, 지하철 열차 통과·대화 문장이 끊기지 않고 100% 위상 동기화 유지 |
| **20ms 등전력 크로스페이드** | `Float32Array(128)` 코사인/사인 커브 (`cos(x·π/2)` fade-out, `sin(x·π/2)` fade-in)를 `gain.setValueCurveAtTime(curve, now, 0.02)`로 적용 | 뚝 끊기는 클릭/팝 잡음 `0%`, 전환 중간 구간 체감 음량 함몰(Power Dip) 방지 |
| **무점수 3대역 실시간 `AnalyserNode` 바** | `fftSize = 2048`, `smoothingTimeConstant = 0.82`. `ANC OFF` 브랜치의 실시간 대역별 에너지(`E_ref[Low|Mid|High]`) 대비 현재 활성 모드(`E_cur[Low|Mid|High]`)의 상대 차이 **`ΔdB = 20·log10(E_cur / E_ref)`** 연산 | ① **브랜드 점수·순위 완전 배제**<br>② `ANC OFF` 선택 시 3대역 모두 `0.0 dB (기준선)`으로 정렬되어 사용자가 "패시브 대비 ANC/주변음이 어느 대역을 얼마나 바꾸는지" 직관적 체감<br>③ GPU 가속(`transform: scaleY()`) + `tabular-nums`로 60fps 렌더링 |
| **배경 음악 레이어(옵션)** | CC0 레퍼런스 음악 스템(`ON/OFF` 토글)을 독립 `GainNode`로 혼합, 환경음만 3모드 감쇄가 적용되도록 분리 | "음악을 틀고 지하철을 탔을 때 저역 노이즈가 사라지며 보컬이 또렷해지는" 실사용 시나리오 검증 가능 |
| **오디오 안전장치** | 사용자 제스처 시 `AudioContext.resume()`, 마스터 `DynamicsCompressorNode` 리미터(-1 dBFS), 언마운트/SKU 변경 시 15ms 페이드아웃 후 `stop()`·`disconnect()` | 브라우저 자동재생 정책 준수, 피크 클리핑 방지, 메모리/노드 누수 0건 |

---

### 3.2 `SONIC.` KREAM PDP 매립형 화면 구조 설계

#### A. 전체 페이지 골격 (KREAM 실측 1:1 충실 + 최소 침습 매립)
1. **상단 GNB (`86px`, `#FFFFFF`, `1px solid rgba(0,0,0,0.06)`)**:
   - 좌측: `KREAM` 워드마크 + 4종 검증 SKU 빠른 전환 스위처(`AirPods Max USB-C` / `WH-1000XM6` / `QC Ultra` / `Beoplay H100` — 실존 ID 배지 포함).
   - 우측: KREAM 기본 메뉴(`HOME · STYLE · SHOP`) + **우상단 대형 고가독성 `[기획 노트]` 전용 버튼** (`height: 40px`, 고대비 `#222222` 배경 + `#FFFFFF` 텍스트 + 미세 문서 SVG 아이콘, 4K~모바일 상시 접근 가능).
2. **메인 2컬럼 컨테이너 (`max-width: 1280px`, `1440px` 좌우 `80px`, 4K 중앙 정렬 + `clamp()` 유동 타이포)**:
   - **좌측 컬럼 (`760px`, 내부 `680px`)**:
     1) **상품 비주얼 히어로 (`680×680` / 컴팩트 `680×520`)**: `#F4F4F4` 클린 서피스, 실측 SKU 컬러 스와치 & "지금 보고 있는 SKU" 메타.
     2) **Sticky 탭바 (`45px`, `top: 86px`, 활성 `2px solid #222222`)**: `상품` | `리뷰` | **`상세 (SONIC.)`** | `추천` — 클릭 시 해당 섹션 스무스 스크롤.
     3) **`상세 정보` 최상단 매립 — `SONIC.` HATS 청감 모듈 (`680px` 풀폭 카드)**:
        - **상단 헤더 바**: `SONIC.` 모노그램 + `HATS ACOUSTIC PREVIEW` 마이크로 캡스 + 데이터 출처 뱃지(`RTINGS HATS CURVE` / `ESTIMATED · HATS READY`) + **[재생 기기 차이 고지 툴팁/배너]** (*"이어폰·헤드폰 착용 권장 · `ANC OFF` 대비 상대 감쇄 경향 체험용이며 실제 착용감·재생 기기에 따라 차이가 있습니다"*).
        - **환경 시나리오 셀렉터 (3종 + 음악 믹스 토글)**: `지하철 (Subway)` | `카페 (Cafe)` | `기내 (Cabin)` + `레퍼런스 음악 함께 듣기` 물리 토글.
        - **Teenage Engineering 스타일 3모드 물리 토글 데크**:
          - `ANC OFF (패시브 기준)` | `ANC ON (노이즈 캔슬링)` | `TRANSPARENCY (주변음)`
          - `#F4F4F4` 음각 데크 위 `#FFFFFF` / `#222222` 키캡, 1px 하이라이트 베벨, 활성 모드 `#EF6253` 인디케이터 LED 도트, `160ms cubic-bezier(0.2, 0.8, 0.2, 1)` 눌림 물리 모션.
        - **무점수 3대역 실시간 `AnalyserNode` 비교 바 (`ANC OFF` 기준선 `0.0 dB` 대비)**:
          - `LOW (20–250 Hz)` · `MID (250–2 kHz)` · `HIGH (2 kHz+)` 3컬럼 바 + `tabular-nums` 실시간 `ΔdB` 수치 + 해당 모델의 패시브/액티브/투과 특성 1줄 팩트 요약(우열 형용사·별점 0%).
     4) **하단 `KREAM STYLE` 실착 후기 연결 섹션 (`680px`, 4열 스타일 카드 그리드)**:
        - 청감 직후 가장 큰 구매 장벽인 **"실제 착용 핏·무게감·안경 착용 시 밀폐감·데일리 코디"**를 연결 검증.
        - 현재 선택한 환경 태그(`#지하철출퇴근`, `#카페작업`, `#기내장거리`)와 연동된 필터 칩으로 해당 시나리오 실착 후기를 즉시 큐레이션, 카드 클릭 시 스타일 상세 모달 및 우측 `구매하기` CTA로 자연 전환.
     5) **상품 추가 정보 / 검수 안내 아코디언**: KREAM 실측 하단 구조 1:1 유지.
   - **우측 Sticky 구매 컬럼 (`520px`, 내부 `440px`, `position: sticky; top: 106px`)**:
     - 브레드크럼(`테크 > 헤드폰/이어폰`), 발매가, 할인율(`#EF6253`) + 즉시구매가(`tabular-nums`), 국/영문명, `판매` + `구매하기(#EF6253, h:52px, r:10px)` 버튼, KREAM 정품보증·배송·모델번호/발매일/발매가/색상 스펙 카드, 실측 거래 현황 요약, 그리고 **"상세 탭에서 `SONIC.` 사운드 체험하기"** 앵커 점프 링크.

#### B. 우상단 대형 고가독성 `[기획 노트]` 뷰 설계
- **트리거**: 헤더 우상단 상시 고정 대형 필 버튼 `[기획 노트 · PM BRIEF]` (`min-height: 40px`, `14px/600`, 고대비 `#222222` / `#FFFFFF`, 명도 대비 `15.9:1`).
- **레이아웃**: 우측 슬라이드오버 대형 아티클 드로어(데스크톱 폭 `min(720px, 92vw)`, 배경 `#FFFFFF`, `18px` 헤딩 / `15px` `line-height: 1.65` 본문, `word-break: keep-all`) — 3개 탭/섹션으로 구조화:
  1. **해외 플랫폼 HATS 검증 사례**:
     - `Crutchfield SpeakerCompare`(온라인 사전 청감 → 구매 확신/반품률 저감), `RTINGS / SoundGuys`(HATS 3대역·3환경 표준 계측 체계), `LoudnWireless`(동일 음량 상대 비교·재생 기기 한계 고지 UX)의 검증된 패턴을 KREAM 한국형 테크 커머스 맥락으로 통합한 근거 제시.
  2. **브랜드 우열 배제 리스크 방어 (Brand-Neutral Governance)**:
     - **Scoreless 원칙**: "ANC 1위", "9.7점", "경쟁사 압도" 같은 서열화·비방 표현을 100% 금지하여 제조사(Apple/Sony/Bose/B&O) 반발 및 표시광고법 리스크 원천 차단.
     - **자기 기준선(`ANC OFF`) 상대 비교**: 타 브랜드와의 억지 랭킹 대신, 각 모델 자체의 `패시브 착용(ANC OFF)` 대비 `ANC ON` / `Transparency` 변화폭을 중립적으로 제시.
     - **투명한 데이터 출처 및 면책 고지**: 프로토타입(오프라인 FIR 베이크)과 상용화(공인 HATS 랩 실녹음 WAV 직교체) 경계 명시 + 사용자 재생 기기 차이 상시 안내.
  3. **고감도 청감 마케팅을 통한 글로벌 오디오 브랜드 공식 입점 확대 논리**:
     - **문제 진단**: 현재 KREAM 헤드폰 PDP(`상세 정보`)는 누끼 사진 1~2장 반복 또는 완전 공백(`/508272` H100)으로, 하이엔드 브랜드가 공식 입점(B2C)해 제품의 핵심 가치인 "사운드·정숙성"을 전달할 지면이 없음(`B&W Px8`은 아예 미입점 상태).
     - **해결 레버리지**: `SONIC.`을 **글로벌 오디오 브랜드 공식 HATS 사운드 쇼룸 슬롯**으로 개방 → ① BOSE(`/699225` 직배송)형 공식 입점 브랜드의 상세페이지 퀄리티 혁신, ② B&O(`219만+`)·B&W·Sennheiser·Focal 등 하이엔드 브랜드의 KREAM 공식 입점 명분 확보, ③ MZ 테크·패션 고객의 "듣고(`SONIC.`) → 핏 보고(`KREAM STYLE`) → 즉시 구매(`구매하기`)" 완결 퍼널로 고단가 테크 카테고리 객단가(AOV) 및 브랜드 직거래 비중 확대.

---

## 4. 2단계(구현 단계) 착수 전 체크리스트

- [x] KREAM 실존 4종 SKU ID·모델번호·발매가·현재가 라이브 실측 완료 (추측 ID 0건)
- [x] KREAM PDP 2컬럼(`1280px` = 좌 `760px`[내부 `680px`] + 우 `520px`[내부 `440px`]), 컬러/헤어라인(`rgba(0,0,0,0.06)`), 탭바(`45px`), `상세 정보` 공백 DOM/CSS 1:1 추출 완료
- [x] 해외 4대 레퍼런스(Crutchfield, RTINGS/SoundGuys, LoudnWireless, Teenage Engineering) UX·CSS·계측 체계 실측 및 4종 정량 감쇄 프로파일 확정
- [x] 무서버 오프라인 FIR 베이크 WAV 파이프라인 + 3모드 동시 루프/20ms 등전력 크로스페이드 + 무점수 3대역 `AnalyserNode` + `[기획 노트]` + `KREAM STYLE` 연결 설계 완료
- [ ] **다음 단계(승인 후 2단계)**: `/home/rlawlstjr346/kream-sonic` 내 Next.js/Vite 앱 스캐폴딩(포트 `3050`), CC0 환경음 + Python 오프라인 FIR 컨볼루션 WAV 생성 스크립트, UI 구현 및 Playwright `1440×900` / `3840×2160` / `390×844` 시각 검수 진행
