"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Check, ChevronRight } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import { formatWon, getStockMetrics } from "@/domain/cycleEngine";
import { ProductIcon } from "@/components/icons/ProductIcon";

export default function OrderCompletePage() {
  const { lastCompletedOrder, items } = useRefilly();

  // 직접 URL 진입 시 프로토타입 기본값(화장지 30롤)으로 폴백
  const order = lastCompletedOrder ?? {
    id: "preview",
    itemId: "tp",
    itemName: "화장지 30롤",
    icon: "tp" as const,
    mallName: "A몰",
    totalPrice: 14900,
    orderedAt: "2026-12-08",
    etaLabel: "내일 도착",
    nextAlertDateLabel: "12월 27일",
    status: "결제 완료" as const,
    method: "바로 결제" as const,
  };

  // 방금 주문한 품목 외에 가장 임박하거나 확인이 필요한 연관 품목 추천
  const nextUpItem = items
    .filter((it) => it.id !== order.itemId && !it.paused)
    .sort((a, b) => getStockMetrics(a).daysLeft - getStockMetrics(b).daysLeft)[0];

  const nextUpMetrics = nextUpItem ? getStockMetrics(nextUpItem) : null;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-5 pt-20 pb-5">
        {/* 완료 체크 아이콘 + 타이틀 */}
        <section className="flex flex-col items-center gap-3.5 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1E7A50]">
            <Check className="h-10 w-10 text-white" strokeWidth={2.6} />
          </span>
          <h1 className="text-[26px] font-bold tracking-[-0.4px] text-[#15201B]">
            주문 완료
          </h1>
          <span className="text-[15px] text-[#5B6660]">
            {order.etaLabel.replace("도착", "도착해요")}
          </span>
        </section>

        {/* 주문 상품 + 다음 알림 예정일 */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3.5 rounded-[18px] border border-[#E3E6E0] bg-white p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F2EB] text-[#1E7A50]">
              <ProductIcon type={order.icon} size={22} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-bold text-[#15201B]">
                {order.itemName}
              </span>
              <span className="text-[13px] text-[#5B6660]">{order.mallName}</span>
            </div>
            <span className="shrink-0 text-[17px] font-bold text-[#15201B]">
              {formatWon(order.totalPrice)}
            </span>
          </div>

          <div className="flex items-center gap-3.5 rounded-[18px] bg-[#E6F2EB] p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white text-[#1E7A50]">
              <Calendar className="h-[22px] w-[22px]" strokeWidth={1.9} />
            </span>
            <div className="flex flex-1 flex-col gap-0.5 text-[#145A3A]">
              <span className="text-[13px]">다음 알림</span>
              <span className="text-[17px] font-bold">
                {order.nextAlertDateLabel}
              </span>
            </div>
          </div>
        </section>

        {/* 근접 D-day 품목 넛지 카드 */}
        {nextUpItem && nextUpMetrics && (
          <Link
            href={`/order/${nextUpItem.id}`}
            className="flex items-center gap-3.5 rounded-[18px] border border-[#E3E6E0] bg-white p-4 text-[#15201B] transition-colors hover:border-[#1E7A50]"
          >
            <span className="shrink-0 rounded-full bg-[#FBEDE3] px-[9px] py-1 text-[13px] font-bold text-[#9A3A0B]">
              {nextUpMetrics.ddayLabel}
            </span>
            <span className="flex-1 text-[15px] font-semibold">
              {nextUpItem.shortName}도 함께 볼까요
            </span>
            <ChevronRight className="h-[18px] w-[18px] text-[#8A948E]" />
          </Link>
        )}
      </main>

      <footer className="shrink-0 px-5 pt-3 pb-[26px]">
        <Link
          href="/"
          className="flex h-14 items-center justify-center rounded-[16px] bg-[#15201B] text-[17px] font-bold text-white transition-colors hover:bg-[#23322B]"
        >
          홈으로
        </Link>
      </footer>
    </div>
  );
}
