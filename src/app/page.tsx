"use client";

import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import {
  formatKoreanMonthDay,
  formatWon,
  getStockMetrics,
} from "@/domain/cycleEngine";
import { ProductIcon, RefillyBrandIcon } from "@/components/icons/ProductIcon";
import { BottomNav } from "@/components/layout/BottomNav";

export default function HomePage() {
  const { items, unreadNotificationCount, decideWaterDeal } = useRefilly();

  const activeItems = items.filter((it) => !it.paused);
  const sortedByUrgency = [...activeItems].sort(
    (a, b) => getStockMetrics(a).daysLeft - getStockMetrics(b).daysLeft
  );

  // 오늘 주문할 Hero 품목 (기본: 가장 임박한 정상 품목, 없으면 최상단 품목)
  const heroItem =
    sortedByUrgency.find((it) => it.caseType === "NORMAL") ?? sortedByUrgency[0];
  const heroMetrics = heroItem ? getStockMetrics(heroItem) : null;

  const priceUpItem = activeItems.find((it) => it.caseType === "PRICE_UP");
  const outOfStockItem = activeItems.find((it) => it.caseType === "OUT_OF_STOCK");
  const dealItem = activeItems.find((it) => it.caseType === "DEAL" && it.deal);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      {/* 상단 앱 헤더 */}
      <header className="flex shrink-0 items-center justify-between pt-4 pr-3 pb-2 pl-5">
        <div className="flex items-center gap-2">
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#1E7A50]">
            <RefillyBrandIcon size={18} />
          </span>
          <h1 className="text-[20px] font-bold tracking-[-0.3px] text-[#15201B]">
            리필리
          </h1>
        </div>
        <Link
          href="/notifications"
          aria-label={`알림 ${unreadNotificationCount}개`}
          className="relative flex h-11 w-11 items-center justify-center text-[#15201B]"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
          {unreadNotificationCount > 0 && (
            <span className="absolute top-[9px] right-[10px] h-2 w-2 rounded-full border-2 border-[#F5F6F2] bg-[#C2410C]" />
          )}
        </Link>
      </header>

      {/* 스크롤 본문 */}
      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-2 pb-6">
        {/* 1. 오늘 주문할 품목 Hero 카드 (CASE A) */}
        {heroItem && heroMetrics && (
          <Link
            href={`/order/${heroItem.id}`}
            className="flex flex-col gap-[18px] rounded-[22px] bg-[#17613F] p-5 text-white transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#D6EDE0]">
                오늘 주문할 품목
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-bold text-[#17613F]">
                {heroMetrics.ddayLabel}
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-white/14">
                <ProductIcon type={heroItem.icon} size={28} strokeWidth={1.8} />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[22px] font-bold tracking-[-0.3px]">
                  {heroItem.fullName}
                </span>
                <span className="text-[14px] text-[#D6EDE0]">
                  {heroItem.mallName} {formatWon(heroItem.price)}
                </span>
              </div>
            </div>

            <span className="block h-1.5 overflow-hidden rounded-[3px] bg-white/20">
              <span
                className="block h-1.5 rounded-[3px] bg-white transition-all"
                style={{ width: `${heroMetrics.remainingPct}%` }}
              />
            </span>

            <span className="flex h-12 items-center justify-center rounded-[14px] bg-white text-[15px] font-bold text-[#17613F]">
              주문하러 가기
            </span>
          </Link>
        )}

        {/* 2. 확인이 필요해요 (CASE B / CASE D / CASE C 특가) */}
        {(priceUpItem || outOfStockItem || dealItem) && (
          <section className="flex flex-col gap-3">
            <h2 className="text-[16px] font-bold text-[#15201B]">확인이 필요해요</h2>

            {(priceUpItem || outOfStockItem) && (
              <div className="grid grid-cols-2 gap-3">
                {priceUpItem && (
                  <Link
                    href={`/order/${priceUpItem.id}`}
                    className="flex flex-col gap-2 rounded-[18px] border border-[#E3E6E0] bg-white p-4 transition-colors hover:border-[#D2691E]"
                  >
                    <span className="self-start rounded-[6px] bg-[#FBEDE3] px-2 py-[3px] text-[12px] font-bold text-[#9A3A0B]">
                      가격 상승
                    </span>
                    <span className="text-[26px] font-bold tracking-[-0.5px] text-[#B4470F]">
                      +{priceUpItem.priceIncreasePct ?? 12}%
                    </span>
                    <span className="text-[14px] font-semibold text-[#15201B]">
                      {priceUpItem.shortName}
                    </span>
                  </Link>
                )}

                {outOfStockItem && (
                  <Link
                    href={`/order/${outOfStockItem.id}`}
                    className="flex flex-col gap-2 rounded-[18px] border border-[#E3E6E0] bg-white p-4 transition-colors hover:border-[#B42318]"
                  >
                    <span className="self-start rounded-[6px] bg-[#FDECEA] px-2 py-[3px] text-[12px] font-bold text-[#B42318]">
                      품절
                    </span>
                    <span className="text-[26px] font-bold tracking-[-0.5px] text-[#B42318]">
                      대체 {outOfStockItem.alternatives?.length ?? 3}개
                    </span>
                    <span className="text-[14px] font-semibold text-[#15201B]">
                      {outOfStockItem.shortName}
                    </span>
                  </Link>
                )}
              </div>
            )}

            {/* CASE C: 특가 인라인 의사결정 카드 */}
            {dealItem && dealItem.deal && (
              <div className="flex flex-col gap-3.5 rounded-[18px] border border-[#E3E6E0] bg-white p-4">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex flex-col gap-1.5">
                    <span className="self-start rounded-[6px] bg-[#E8F0FB] px-2 py-[3px] text-[12px] font-bold text-[#1D55A8]">
                      특가
                    </span>
                    <span className="text-[15px] font-bold text-[#15201B]">
                      {dealItem.fullName}
                    </span>
                  </div>
                  <span className="text-[28px] font-bold tracking-[-0.5px] text-[#1D55A8]">
                    -{dealItem.deal.discountPct}%
                  </span>
                </div>

                {dealItem.deal.decision === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => decideWaterDeal(dealItem.id, "stocked")}
                      className="h-11 flex-1 cursor-pointer rounded-[12px] bg-[#1D55A8] text-[14px] font-bold text-white transition-colors hover:bg-[#17468C]"
                    >
                      미리 사두기
                    </button>
                    <button
                      type="button"
                      onClick={() => decideWaterDeal(dealItem.id, "wait")}
                      className="h-11 flex-1 cursor-pointer rounded-[12px] bg-[#EEF0EC] text-[14px] font-semibold text-[#15201B] transition-colors hover:bg-[#E2E6DF]"
                    >
                      원래대로
                    </button>
                  </div>
                ) : (
                  <div className="flex h-11 items-center gap-2 rounded-[12px] bg-[#E8F0FB] px-3 text-[14px] font-semibold text-[#1D3F73]">
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2.6} />
                    <span>
                      {dealItem.deal.decision === "stocked"
                        ? `${formatWon(dealItem.deal.dealPrice)}에 주문했어요`
                        : `${formatKoreanMonthDay(dealItem.nextDepletionDate)}에 알려드릴게요`}
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* 3. 남은 양 게이지 리스트 */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#15201B]">남은 양</h2>
            <Link
              href="/items"
              className="text-[12.5px] font-semibold text-[#5B6660] hover:text-[#1E7A50]"
            >
              전체 보기
            </Link>
          </div>
          <div className="flex flex-col rounded-[18px] border border-[#E3E6E0] bg-white px-4 py-1.5">
            {sortedByUrgency.slice(0, 6).map((item, idx, arr) => {
              const m = getStockMetrics(item);
              const isLast = idx === arr.length - 1;
              return (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className={`flex min-h-[48px] items-center gap-3 transition-colors hover:opacity-80 ${
                    isLast ? "" : "border-b border-[#EEF0EC]"
                  }`}
                >
                  <span className="w-[76px] shrink-0 truncate text-[14px] font-semibold text-[#15201B]">
                    {item.shortName}
                  </span>
                  <span className="block h-1.5 flex-1 overflow-hidden rounded-[3px] bg-[#EEF0EC]">
                    <span
                      className="block h-1.5 rounded-[3px] transition-all"
                      style={{
                        width: `${m.remainingPct}%`,
                        backgroundColor: m.isUrgent ? "#D2691E" : "#1E7A50",
                      }}
                    />
                  </span>
                  <span
                    className="w-11 shrink-0 text-right text-[14px] font-bold"
                    style={{ color: m.isUrgent ? "#B4470F" : "#4A544F" }}
                  >
                    {m.ddayLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
