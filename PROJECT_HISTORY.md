# 리필리 (Refilly) 프로젝트 히스토리

> 이 문서는 **어떤 세션·기기·에이전트에서 이 저장소를 이어받더라도** 프로젝트 시작부터 바로 직전 세션까지의 모든 맥락, 의사결정, 구현 상태, 다음 할 일을 즉시 공유하기 위한 단일 진실 공급원(Single Source of Truth)입니다.
>
> **규칙**: `.agents/rules/session-history-sync.md` 및 `AGENTS.md`에 따라 모든 세션은 시작 시 이 문서를 읽고, 의미 있는 변경/결정/배포 후 반드시 아래 **0번(최신 핸드오프)**, **5번(로드맵)**, **6번(세션 로그)**을 갱신한 뒤 Git에 함께 반영합니다.

---

## 0. 최신 세션 핸드오프 (Latest Handoff)

- **마지막 업데이트**: `2026-12-08` (`Session 01`)
- **현재 브랜치 / 상태**: `main` (GitHub `https://github.com/woongiiit/refilly` 푸시 및 Vercel 프로덕션 배포 완료)
- **GitHub 저장소**: https://github.com/woongiiit/refilly
- **현재 배포 URL**: https://refilly-ten.vercel.app (별칭: https://refilly-woongiiits-projects.vercel.app)
- **직전 세션 완료 요약**:
  - 생필품 자동 구매 에이전트 사업성 검토 + 프로토타입 HTML(7화면) 분석 완료
  - Next.js 15 + TypeScript + Tailwind CSS v4 모바일 웹/PWA 앱 전체 구현 완료 (7개 핵심 화면 + 누락 4개 화면 + 이상치 제외 주기 학습 엔진 `src/domain/cycleEngine.ts` + `localStorage` 상태 영속화)
  - 크로스-세션 히스토리 지속 공유 규칙(`.agents/rules/session-history-sync.md`, `AGENTS.md`, `PROJECT_HISTORY.md`) 구축 완료
  - Vercel 프로덕션 배포 완료 (`dpl_3RAygdX7noPFYBRqM2SGsGFvgvdz`, SSO 보호 비활성화 → 누구나 공개 접근 가능)
  - GitHub 원격 저장소(`https://github.com/woongiiit/refilly`) 초기 커밋 및 푸시 완료
- **현재 블로커 / 대기 사항**:
  - 로컬 Windows Node `v22.12.0` + 한글 경로 버그 → 로컬 빌드 시 Node `v22.13+` 업그레이드 또는 영문 폴더명(`refilly`)으로 클론해 사용 권장 (Vercel 리눅스 빌드는 정상 동작)
- **다음 세션 바로 할 일 (Next Actions)**:
  1. 배포된 URL(`https://refilly-ten.vercel.app`)에서 모바일 실기기/브라우저 UX 피드백 수집 및 UI/로직 개선
  2. 백엔드(Supabase PostgreSQL + `pgvector`) 스키마 구축 및 `localStorage` → API 전환
  3. 온보딩 영수증/주문내역 스크린샷 파서(Vision LLM) 및 네이버 쇼핑 검색 API 가격/대체품 연동 착수

---

## 1. 프로젝트 개요 & 핵심 가치

- **서비스명**: 리필리 (Refilly)
- **핵심 문제**: 휴지·세제·생수·물티슈 등 반복 구매가 필요한 생필품의 **가사 인지 노동(Mental Load)** 감소
- **기존 정기배송 대비 차별점**:
  1. **승인형(Human-in-the-loop) 재구매**: 소진 2~3일 전 미리 물어보고 승인 시 결제 → 원치 않을 때 물건이 쌓이는 공포 제거
  2. **멀티 플랫폼 통합 관리**: 쿠팡·네이버·컬리 등 흩어진 구매처를 한곳에서 주기 관리
  3. **가격 상승 & 품절 방어**: 배송비 포함 크로스-몰 최저가 비교(CASE B), 단위가격 정규화 기반 대체품 추천 및 재입고 알림(CASE D), 특가 미리 사두기(CASE C)
  4. **적응형 소비 주기 학습**: 대량 구매 등 이상치(Outlier)를 자동 제외하고, 미루기·조기 소진 피드백으로 개인별 실제 소비 주기 보정

---

## 2. 사업성 & 아키텍처 핵심 결정 사항

| 영역 | 결정 사항 | 근거 |
| :--- | :--- | :--- |
| **클라이언트 스택** | **Next.js 15 (App Router, TypeScript, Tailwind CSS v4) 모바일 웹 / PWA** | 브라우저·모바일에서 즉시 검증 가능, 추후 카카오 알림톡 연동 및 앱 래핑에 유리 |
| **온보딩 전략** | 결제내역 자동 스캔 UX + URL 직접 추가 폴백 | 초기 수동 등록 마찰 최소화 (추후 스크린샷 Vision LLM 파싱 → 이메일/마이데이터 연동 순 확장) |
| **결제 실행 전략** | **Phase 1: 딥링크/확인형 → Phase 2: 핵심 생필품 직연동 + 빌링키 1-Tap** | 대형 이커머스 RPA 대리 결제의 봇 차단·2FA·약관 리스크 회피 |
| **수익 모델(BM)** | 1~2위 오가닉 추천 + 3위 투명한 `광고` 뱃지 (신뢰 가드레일) + 적시성 브랜드 스위칭 쿠폰 | 추천 신뢰도를 훼손하지 않으면서 소진 D-3 시점 고전환 마케팅 수익화 |
| **세션 연속성 규칙** | `.agents/rules/session-history-sync.md` + `AGENTS.md` + `PROJECT_HISTORY.md` | 어느 기기/세션에서 클론해도 시작부터 직전 세션까지 히스토리 자동 공유 및 누적 |

---

## 3. 화면 구성 & 도메인 규칙 (구현 완료)

원본 기획: `리필리 모바일 앱 프로토타입.html` (7개 화면) → 전체 React 컴포넌트화 및 누락 화면 4종 보완 완료

| 화면 / 라우트 | 구현 내용 & 핵심 규칙 |
| :--- | :--- |
| **01. 온보딩** (`/onboarding`) | 2단계 프로그레스: Step 1 자동 스캔 6품목 선택 + 링크 직접 추가 / Step 2 알림 권한·야간 무음·배송지·결제 방식 설정 |
| **02. 홈** (`/`) | Hero 임박 카드(CASE A), 가격 상승(CASE B)·품절(CASE D) 진입, **특가 -15%(CASE C) 인라인 결정**, 남은 양 게이지 리스트 |
| **03. 품목 상세** (`/items/[id]`) | 소진 D-day, 최근 6회 구매 간격 바 차트(**이상치 점선 `제외` 자동 필터링**), 알림 시점(1~5일 전), 야간 알림 끄기, 구매 이력 |
| **04. CASE A 정상 주문** (`/order/tp`) | 평소 가격 확인, 3지표(도착/배송비/단위가격), `바로 결제`, `5일 미루기`(2회 연속 시 주기 +3일 자동 연장), `벌써 다 썼어요`(주기 즉시 단축) |
| **05. CASE B 가격 상승** (`/order/det`) | 가격 인상폭(`+12%`) 비교 + **배송비 포함 총액** 기준 몰 3곳 선택 및 동적 CTA |
| **06. CASE D 품절·대체품** (`/order/wipe`) | 재입고 자동 알림 + 단위가격 기준 유사품 3개(`일치도%`, `광고` 뱃지) + `이번 한 번만`(재입고 시 원복) vs `앞으로 계속`(기본 구매처 교체) |
| **07. 주문 완료** (`/order/complete`) | 도착 예정일, 다음 알림일 자동 계산(`cycleDays - leadDays`), 근접 D-day 품목 크로스셀 |
| **보완 화면** | `내 품목` (`/items`), `주문` (`/order`), `알림 센터` (`/notifications`), `내 정보` (`/profile`), `링크 직접 등록 시트` (`AddByLinkSheet`) |

### 주요 코드 위치
- **도메인 모델 & 주기 엔진**: `src/domain/types.ts`, `src/domain/cycleEngine.ts`, `src/domain/seedData.ts`
- **전역 상태(`localStorage` 영속화)**: `src/store/RefillyContext.tsx`
- **레이아웃 & 데스크톱 프리뷰 툴바**: `src/components/layout/MobileShell.tsx`, `src/components/layout/BottomNav.tsx`
- **주문 분기 컴포넌트**: `src/components/order/CaseANormal.tsx`, `CaseBPriceUp.tsx`, `CaseDOutOfStock.tsx`

---

## 4. 알려진 이슈 & 주의사항

- **로컬 Windows Node.js `v22.12.0` + 한글 경로 버그**: Windows에서 Node `v22.12.0`으로 한글 폴더 경로(`Desktop\리필리`) 내 `require()` 실행 시 C++ Access Violation(`0xC0000005`) 발생.
  - **해결**: 로컬 실행 시 Node.js를 `v22.13.0` 이상 LTS로 업데이트하거나 영문 경로(`refilly`)에서 클론/실행. (Vercel/Linux 클라우드 빌드 환경에서는 영향 없음)

---

## 5. 다음 단계 로드맵 (Backlog)

- [x] 프로젝트 아이디어 사업성 검토 및 프로토타입(7화면) 도메인 규칙 분석
- [x] Next.js 15 모바일 웹/PWA 전체 화면 + 소비 주기 학습 엔진 구축
- [x] 크로스-세션 히스토리 자동 공유 규칙(`.agents/rules/session-history-sync.md`, `AGENTS.md`, `PROJECT_HISTORY.md`) 구축
- [x] GitHub 저장소 생성 및 초기 커밋·푸시 (`https://github.com/woongiiit/refilly`)
- [x] Vercel 프로덕션 공개 배포 (`https://refilly-ten.vercel.app`) 및 라우트 접근성 검증
- [ ] **Backend / DB 연동**: Supabase(PostgreSQL + `pgvector`) 스키마 적용 및 `localStorage` → API 라우트 전환
- [ ] **실제 온보딩 파서 구현**: 영수증/주문내역 스크린샷 업로드 → Gemini Flash Vision OCR 파싱 API
- [ ] **가격·품절 감시 워커**: 네이버 쇼핑 검색 API 연동 + Inngest/Vercel Schedules 기반 D-5 ~ D-1 자동 판정
- [ ] **알림 채널 연동**: 웹 푸시(Web Push) 또는 카카오 알림톡 연동

---

## 6. 세션 로그 (Session Log)

> 새 세션은 **최상단(최신순)**에 추가하며, 기존 세션 기록은 삭제하지 않습니다.

### [2026-12-08] Session 01 — 아이디어 검증, 프로토타입 분석, Next.js PWA MVP 구축 및 히스토리 규칙 수립
- **작업 요약**:
  1. 생필품 자동 구매 에이전트 아이디어의 사업성(페인포인트, 온보딩·자동결제·BM 리스크, 적시성 스위칭 쿠폰 피벗) 및 3단계 기술 아키텍처 검토.
  2. 사용자가 작성한 `리필리 모바일 앱 프로토타입.html`(7개 화면) 언패킹 및 도메인 규칙 전수 분석.
  3. Next.js 15 + TypeScript + Tailwind CSS v4 기반 모바일 웹/PWA 프로젝트 초기 세팅 및 7개 핵심 화면 + 누락 4개 화면(`내 품목`, `주문`, `알림 센터`, `내 정보`, 온보딩 Step 2, 링크 등록 바텀시트) 구현.
  4. 이상치 제외 주기 계산·연속 미루기 연장·조기 소진 단축·특가 연장 로직을 `src/domain/cycleEngine.ts`에 분리 구현.
  5. 어느 세션/기기에서든 프로젝트 시작부터 직전 세션 히스토리를 공유·지속 갱신하도록 `.agents/rules/session-history-sync.md`, `AGENTS.md`, `PROJECT_HISTORY.md`, `README.md` 작성 및 로컬 Git 초기화(`main`).
  6. Vercel 프로덕션 배포 완료 (`https://refilly-ten.vercel.app`, Project `prj_QBCMe0xshPzj0AbBYNOm3pFHxpPy`, Deployment `dpl_3RAygdX7noPFYBRqM2SGsGFvgvdz`, 공개 접근 활성화).
  7. GitHub 원격 저장소(`https://github.com/woongiiit/refilly`) 연결 및 초기 소스·프로토타입·히스토리·규칙 일괄 푸시 완료.
- **핵심 파일**:
  - `src/domain/cycleEngine.ts`, `src/domain/seedData.ts`, `src/store/RefillyContext.tsx`
  - `src/app/page.tsx`, `src/app/onboarding/page.tsx`, `src/app/items/[id]/page.tsx`, `src/app/order/[id]/page.tsx`, `src/app/order/complete/page.tsx`
  - `.agents/rules/session-history-sync.md`, `AGENTS.md`, `PROJECT_HISTORY.md`, `README.md`
- **주요 이슈**:
  - 로컬 Windows Node `v22.12.0` + 한글 경로 버그로 로컬 `next build` 차단 → Vercel 클라우드 빌드/배포 및 GitHub 이관 진행 중.
- **다음 세션에서 이어서 할 작업**:
  - GitHub 원격 저장소 푸시 및 Vercel 프로덕션 배포 완료 후 URL 기록 및 전체 화면 동작 검증.
