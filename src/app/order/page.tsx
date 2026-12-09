"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, PackageCheck } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import { formatWon, getStockMetrics } from "@/domain/cycleEngine";
import { ProductIcon } from "@/components/icons/ProductIcon";
import { BottomNav } from "@/components/layout/BottomNav";

export default function OrdersTabPage() {
  const { items, orders } = useRefilly();

  const pendingActionItems = items.filter(
    (it) =>
      !it.paused &&
      (it.caseType === "PRICE_UP" ||
        it.caseType === "OUT_OF_STOCK" ||
        getStockMetrics(it).daysLeft <= 3)
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      <header className="shrink-0 px-5 pt-5 pb-3">
        <h1 className="text-[22px] font-bold tracking-[-0.3px] text-[#15201B]">
          주문
        </h1>
        <p className="text-[13px] text-[#5B6660]">
          주문 확인이 필요한 품목과 최근 배송 내역이에요
        </p>
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-1 pb-6">
        {/* 확인 대기 품목 */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-[15px] font-bold text-[#15201B]">
            승인 대기 ({pendingActionItems.length})
          </h2>
          {pendingActionItems.length === 0 ? (
            <div className="rounded-[18px] border border-[#E3E6E0] bg-white p-5 text-center text-[13.5px] text-[#5B6660]">
              지금 확인이 필요한 주문이 없어요
            </div>
          ) : (
            pendingActionItems.map((it) => {
              const m = getStockMetrics(it);
              const badge =
                it.caseType === "OUT_OF_STOCK"
                  ? { text: "품절 · 대체품", bg: "#FDECEA", fg: "#B42318" }
                  : it.caseType === "PRICE_UP"
                  ? { text: `가격 +${it.priceIncreasePct ?? 12}%`, bg: "#FBEDE3", fg: "#9A3A0B" }
                  : { text: `${m.ddayLabel} 정상 주문`, bg: "#E6F2EB", fg: "#145A3A" };

              return (
                <Link
                  key={it.id}
                  href={`/order/${it.id}`}
                  className="flex items-center gap-3 rounded-[18px] border border-[#E3E6E0] bg-white p-4 transition-colors hover:border-[#1E7A50]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F2EB] text-[#1E7A50]">
                    <ProductIcon type={it.icon} size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[15px] font-bold text-[#15201B]">
                        {it.fullName}
                      </span>
                      <span
                        className="shrink-0 rounded-[5px] px-1.5 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: badge.bg, color: badge.fg }}
                      >
                        {badge.text}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#5B6660]">
                      {it.mallName} · {formatWon(it.price)}
                    </p>
                  </div>
                  <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#A9B1AB]" />
                </Link>
              );
            })
          )}
        </section>

        {/* 최근 주문 내역 */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-[15px] font-bold text-[#15201B]">최근 주문 내역</h2>
          <div className="flex flex-col gap-2.5">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-col gap-2.5 rounded-[18px] border border-[#E3E6E0] bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#1E7A50]">
                    <PackageCheck className="h-4 w-4" />
                    {ord.status} · {ord.etaLabel}
                  </span>
                  <span className="text-[12px] text-[#5B6660]">{ord.orderedAt}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#EEF0EC] text-[#4A544F]">
                    <ProductIcon type={ord.icon} size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-bold text-[#15201B]">
                      {ord.itemName}
                    </p>
                    <p className="text-[12.5px] text-[#5B6660]">
                      {ord.mallName} · {ord.method} · 다음 알림 {ord.nextAlertDateLabel}
                    </p>
                  </div>
                  <span className="shrink-0 text-[15px] font-bold text-[#15201B]">
                    {formatWon(ord.totalPrice)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
