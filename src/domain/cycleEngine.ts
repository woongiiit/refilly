import type { CycleBarPoint, UserItem } from "./types";

/**
 * 프로토타입 기준일: 2026-12-08
 * (화장지 12월 10일 = D-2, 5일 미루기 = 12월 15일, 생수 D-9 = 12월 17일,
 *  화장지 21일 주기 주문 완료 시 2일 전 알림 = 12월 27일)
 */
export const DEMO_TODAY_ISO = "2026-12-08";

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + days);
  return formatIsoDate(dt);
}

export function diffDays(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatKoreanMonthDay(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}월 ${d}일`;
}

export function formatShortDotDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${m}.${String(d).padStart(2, "0")}`;
}

export function formatWon(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}

/**
 * 중앙값(Median) 기반으로 비정상적으로 길거나 짧은 구매 간격(예: 특가 2팩 대량구매 42일)을
 * 자동 이상치(Outlier)로 분류하고 학습 주기(일)를 산출합니다.
 */
export function evaluateCycleHistory(points: CycleBarPoint[]): {
  evaluated: CycleBarPoint[];
  learnedCycleDays: number;
} {
  if (points.length === 0) {
    return { evaluated: [], learnedCycleDays: 30 };
  }

  const sorted = [...points].map((p) => p.days).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];

  const evaluated = points.map((p) => {
    const autoOutlier =
      p.isOutlier ?? (p.days > median * 1.55 || p.days < median * 0.45);
    return {
      ...p,
      isOutlier: autoOutlier,
    };
  });

  const valid = evaluated.filter((p) => !p.isOutlier);
  const pool = valid.length > 0 ? valid : evaluated;

  // 최근 데이터에 약간의 가중치를 부여한 가중 평균
  let weightedSum = 0;
  let weightTotal = 0;
  pool.forEach((p, idx) => {
    const w = 1 + idx * 0.1;
    weightedSum += p.days * w;
    weightTotal += w;
  });

  const learnedCycleDays = Math.max(5, Math.round(weightedSum / weightTotal));
  return { evaluated, learnedCycleDays };
}

/**
 * 품목의 D-day, 잔여율(%), 긴급 상태 여부를 계산합니다.
 */
export function getStockMetrics(item: UserItem, todayIso = DEMO_TODAY_ISO) {
  const daysLeft = diffDays(todayIso, item.nextDepletionDate);
  const ddayLabel =
    daysLeft > 0 ? `D-${daysLeft}` : daysLeft === 0 ? "D-Day" : `D+${Math.abs(daysLeft)}`;
  const rawPct = Math.round((daysLeft / Math.max(1, item.cycleDays)) * 100);
  const remainingPct = Math.max(6, Math.min(100, rawPct));
  const isUrgent = daysLeft <= Math.max(3, item.leadDays + 1);

  return {
    daysLeft,
    ddayLabel,
    remainingPct,
    isUrgent,
    depletionDateLabel: formatKoreanMonthDay(item.nextDepletionDate),
    nextAlertDateIso: addDays(item.nextDepletionDate, -item.leadDays),
    nextAlertDateLabel: formatKoreanMonthDay(
      addDays(item.nextDepletionDate, -item.leadDays)
    ),
  };
}

/**
 * [5일 미루기] 피드백 적용
 * - 다음 소진 예정일을 5일 뒤로 이동
 * - 연속 2회 미루기 시 기본 주기를 +3일 연장하고 스트릭 초기화
 */
export function applySnoozeFeedback(
  item: UserItem,
  snoozeDays = 5
): {
  updated: UserItem;
  feedbackTitle: string;
  feedbackBody: string;
} {
  const newDepletion = addDays(item.nextDepletionDate, snoozeDays);
  const nextStreak = item.snoozeStreak + 1;
  const shouldExtendCycle = nextStreak >= 2;
  const newCycleDays = shouldExtendCycle ? item.cycleDays + 3 : item.cycleDays;

  const updated: UserItem = {
    ...item,
    nextDepletionDate: newDepletion,
    snoozeStreak: shouldExtendCycle ? 0 : nextStreak,
    cycleDays: newCycleDays,
  };

  if (shouldExtendCycle) {
    return {
      updated,
      feedbackTitle: `주기를 ${newCycleDays}일로 늘리고 ${formatKoreanMonthDay(newDepletion)}로 미뤘어요`,
      feedbackBody: "두 번 연속 미뤄서 다음 주기부터 자동 반영돼요",
    };
  }

  return {
    updated,
    feedbackTitle: `${formatKoreanMonthDay(newDepletion)}에 다시 알려드릴게요`,
    feedbackBody: "두 번 미루면 주기를 늘려요",
  };
}

/**
 * [벌써 다 썼어요] 조기 소진 피드백 적용
 * - 남은 일수만큼 주기를 즉시 단축(예: 21일 주기에서 D-2에 누르면 19일)
 */
export function applyEarlyDepletionFeedback(
  item: UserItem,
  todayIso = DEMO_TODAY_ISO
): {
  updated: UserItem;
  feedbackTitle: string;
  feedbackBody: string;
} {
  const daysLeft = Math.max(1, diffDays(todayIso, item.nextDepletionDate));
  const shortenedCycle = Math.max(7, item.cycleDays - Math.min(daysLeft, 3));

  const updated: UserItem = {
    ...item,
    cycleDays: shortenedCycle,
    snoozeStreak: 0,
  };

  return {
    updated,
    feedbackTitle: `주기를 ${shortenedCycle}일로 당겼어요`,
    feedbackBody: "다음 알림부터 반영돼요",
  };
}

/**
 * URL 문자열에서 쇼핑몰·상품명·단가를 추론하는 MVP용 링크 파서 (시뮬레이션)
 */
export function parseProductUrlPreview(rawUrl: string): {
  mallName: string;
  fullName: string;
  shortName: string;
  price: number;
  unitTypeLabel: string;
  unitPrice: number;
  suggestedCycle: number;
  icon: UserItem["icon"];
} {
  const lower = rawUrl.toLowerCase();
  let mallName = "A몰";
  if (lower.includes("coupang")) mallName = "쿠팡";
  else if (lower.includes("naver") || lower.includes("smartstore")) mallName = "네이버 쇼핑";
  else if (lower.includes("kurly")) mallName = "컬리";
  else if (lower.includes("ssg")) mallName = "SSG";
  else if (lower.includes("11st")) mallName = "11번가";

  if (lower.includes("water") || lower.includes("생수") || lower.includes("삼다수")) {
    return {
      mallName,
      fullName: "제주 생수 2L × 12병",
      shortName: "생수",
      price: 11900,
      unitTypeLabel: "1L당",
      unitPrice: 496,
      suggestedCycle: 14,
      icon: "water",
    };
  }
  if (lower.includes("tissue") || lower.includes("휴지") || lower.includes("화장지")) {
    return {
      mallName,
      fullName: "3겹 천연펄프 화장지 30롤",
      shortName: "화장지",
      price: 15200,
      unitTypeLabel: "10m당",
      unitPrice: 169,
      suggestedCycle: 21,
      icon: "tp",
    };
  }
  if (lower.includes("wipe") || lower.includes("물티슈")) {
    return {
      mallName,
      fullName: "도톰한 무향 물티슈 100매 × 10팩",
      shortName: "물티슈",
      price: 17500,
      unitTypeLabel: "1매",
      unitPrice: 18,
      suggestedCycle: 18,
      icon: "wipe",
    };
  }
  if (lower.includes("detergent") || lower.includes("세제")) {
    return {
      mallName,
      fullName: "고농축 액체 세탁세제 3L",
      shortName: "세탁세제",
      price: 21400,
      unitTypeLabel: "100ml당",
      unitPrice: 713,
      suggestedCycle: 45,
      icon: "det",
    };
  }

  return {
    mallName,
    fullName: "프리미엄 키친타올 150매 × 8롤",
    shortName: "키친타올",
    price: 12800,
    unitTypeLabel: "10매당",
    unitPrice: 107,
    suggestedCycle: 30,
    icon: "generic",
  };
}
