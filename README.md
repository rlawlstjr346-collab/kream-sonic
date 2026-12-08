# SONIC.

KREAM 테크(헤드폰) 상품 상세페이지(PDP)의 공백 영역(`상세 정보`)에 **실제 지하철·대중교통 현장 바이노럴(더미헤드·귀 모형 마이크) ANC 청감 영상**을 네이티브 규격으로 매립한 컨셉 프로토타입입니다.

- **Production**: [https://kream-sonic.pages.dev](https://kream-sonic.pages.dev)
- **Concept Note**: [https://kream-sonic.pages.dev/note](https://kream-sonic.pages.dev/note)

## 포함 모델 및 현장 수음 영상

| 모델 | KREAM SKU | 현장 바이노럴 영상 | 기본 시작 시점 | 수음 환경 · 마이크 |
| :--- | :--- | :--- | :---: | :--- |
| **Sony WH-1000XM5 블랙** | [`/products/62649`](https://kream.co.kr/products/62649) | [`JBFsca3MwLo`](https://www.youtube.com/watch?v=JBFsca3MwLo) *(번거로운 임지 IMJI)* | `3:10` (`190s`) | 서울 지하철 출입문·객차 내부·승강장 · 3Dio Free Space 귀 모형 마이크 |
| **Apple AirPods Max USB-C** | [`/products/348143`](https://kream.co.kr/products/348143) | [`-zE1CsM-XLE`](https://www.youtube.com/watch?v=-zE1CsM-XLE) *(The Verge)* | `4:19` (`259s`) | 뉴욕 MTA 지하철 승강장·타임스퀘어·공원 · Neumann KU 100 더미헤드 |

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:3050
```

## 검증 및 빌드

```bash
npx tsc --noEmit && npx vitest run && npm run build
```

## Cloudflare Pages 재배포

```bash
npm run build
npx wrangler pages deploy dist --project-name kream-sonic --branch main --commit-dirty=true
```
