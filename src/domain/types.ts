export type ProductIconKey =
  | "tp"
  | "det"
  | "wipe"
  | "water"
  | "diaper"
  | "dish"
  | "generic";

export type CaseType = "NORMAL" | "PRICE_UP" | "DEAL" | "OUT_OF_STOCK";

export type OrderMethodTag =
  | "바로 결제"
  | "5일 미룸"
  | "특가 2팩"
  | "특가 미리구매"
  | "대체 1회"
  | "구매처 전환"
  | "최저가 전환";

export interface CycleBarPoint {
  month: string;
  days: number;
  isOutlier?: boolean;
  reason?: string;
}

export interface PurchaseLog {
  id: string;
  date: string; // e.g. "11.17"
  isoDate: string; // e.g. "2026-11-17"
  how: OrderMethodTag;
  price: number;
  mall: string;
  itemName: string;
}

export interface MallComparisonOption {
  id: string;
  name: string;
  tag?: string;
  tagVariant?: "best" | "existing";
  shipLabel: string;
  shipWarn?: boolean;
  price: number;
  shippingFee: number;
  totalPrice: number;
  etaLabel: string;
  url: string;
}

export interface AlternativeProduct {
  rank: number;
  id: string;
  name: string;
  mall: string;
  etaLabel: string;
  matchPct: number;
  unitLabel: string;
  unitPrice: number;
  diffPct: number; // negative = cheaper, positive = pricier
  price: number;
  isAd?: boolean;
  url: string;
}

export interface DealInfo {
  discountPct: number; // e.g. 15
  dealPrice: number; // e.g. 10100
  originalPrice: number; // e.g. 11900
  decision: "pending" | "stocked" | "wait";
}

export interface UserItem {
  id: string;
  shortName: string; // e.g. "화장지"
  fullName: string; // e.g. "화장지 30롤"
  icon: ProductIconKey;
  mallName: string; // e.g. "A몰"
  productUrl: string;
  price: number;
  previousPrice: number;
  shippingFee: number;
  etaLabel: string; // e.g. "내일"
  unitTypeLabel: string; // e.g. "10m당" or "1매"
  unitPrice: number; // e.g. 166 or 19
  cycleDays: number; // learned average cycle
  leadDays: number; // notify N days before depletion (1~5)
  nightMute: boolean;
  lastOrderDate: string; // YYYY-MM-DD
  nextDepletionDate: string; // YYYY-MM-DD
  snoozeStreak: number;
  caseType: CaseType;
  priceIncreasePct?: number;
  mallOptions?: MallComparisonOption[];
  alternatives?: AlternativeProduct[];
  restockWatch?: boolean;
  deal?: DealInfo;
  cycleHistory: CycleBarPoint[];
  purchaseLogs: PurchaseLog[];
  paused?: boolean;
  selectedInOnboarding?: boolean;
}

export interface OrderRecord {
  id: string;
  itemId: string;
  itemName: string;
  icon: ProductIconKey;
  mallName: string;
  totalPrice: number;
  orderedAt: string; // YYYY-MM-DD
  etaLabel: string;
  nextAlertDateLabel: string; // e.g. "12월 27일"
  status: "결제 완료" | "배송 준비중" | "배송 중" | "배송 완료";
  method: OrderMethodTag;
}

export interface NotificationItem {
  id: string;
  itemId: string;
  caseType: CaseType | "RESTOCK";
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  href: string;
}

export interface UserProfile {
  name: string;
  address: string;
  paymentMethod: string;
  quietStart: string; // "22:00"
  quietEnd: string; // "08:00"
  globalNightMute: boolean;
  pushEnabled: boolean;
  onboardingCompleted: boolean;
}
