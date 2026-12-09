# 리필리 (Refilly)

생필품 소비 주기를 학습하고, 떨어지기 2~3일 전 **가격 변동·품절·특가**를 자동 감지해 비교·추천과 간편 재주문을 돕는 모바일 웹/PWA 앱입니다.

- **라이브 데모 (Vercel)**: https://refilly-ten.vercel.app
- **GitHub 저장소**: https://github.com/woongiiit/refilly
- **프로젝트 히스토리 & 세션 로그**: [`PROJECT_HISTORY.md`](./PROJECT_HISTORY.md)
- **크로스-세션 히스토리 자동 동기화 규칙**: [`.agents/rules/session-history-sync.md`](./.agents/rules/session-history-sync.md), [`AGENTS.md`](./AGENTS.md)

## 주요 화면 (Routes)

| 경로 | 화면 | 설명 |
| :--- | :--- | :--- |
| `/` | 02. 홈 (재고 흐름) | 오늘 주문할 품목(Hero), 가격 상승/품절/특가(인라인), 남은 양 게이지 |
| `/onboarding` | 01. 온보딩 | Step 1 결제내역 자동 스캔 품목 선택 + Step 2 알림·배송지·결제 설정 |
| `/items` | 내 품목 | 전체 품목 관리, 일시정지/재개, 링크로 직접 추가 |
| `/items/[id]` | 03. 품목 상세 | 이상치 제외 6회 구매 주기 차트, 알림 시점(1~5일 전), 야간 알림, 구매 이력 |
| `/order` | 주문 탭 | 승인 대기 품목 및 최근 주문/배송 내역 |
| `/order/tp` | 04. CASE A 정상 주문 | 평소 가격 확인, 5일 미루기(2회 시 주기 연장), 벌써 다 썼어요(주기 단축) |
| `/order/det` | 05. CASE B 가격 상승 | 배송비 포함 크로스-몰 최저가 비교 선택 |
| `/order/wipe` | 06. CASE D 품절·대체품 | 재입고 알림, 단위가격 기반 대체품 3종(일치도/광고 뱃지), 1회 vs 영구 전환 |
| `/order/complete` | 07. 주문 완료 | 도착 예정일, 다음 알림일 자동 계산, 근접 D-day 품목 넛지 |
| `/notifications` | 알림 센터 | 소진 임박·가격 상승·품절·특가 알림 피드 |
| `/profile` | 내 정보 | 배송지·결제수단·방해금지·재입고 감시·온보딩 재체험·데모 초기화 |

## 로컬 실행

> Windows 환경에서 Node.js `v22.12.0` + 한글 경로 조합은 알려진 Node 버그로 크래시가 발생할 수 있습니다. **Node.js `v22.13+` LTS** 또는 **영문 폴더 경로(`refilly`)**에서 실행하는 것을 권장합니다.

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속하세요. 데스크톱 화면에서는 상단 퀵 점프 바로 7개 핵심 화면을 빠르게 이동하고 데모 상태를 초기화할 수 있습니다.
