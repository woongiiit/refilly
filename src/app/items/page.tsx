"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Pause, Play, Plus, ChevronRight } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import { formatWon, getStockMetrics } from "@/domain/cycleEngine";
import { ProductIcon } from "@/components/icons/ProductIcon";
import { BottomNav } from "@/components/layout/BottomNav";
import { AddByLinkSheet } from "@/components/modals/AddByLinkSheet";

export default function ItemsPage() {
  const { items, updateItemSettings } = useRefilly();
  const [linkOpen, setLinkOpen] = useState(false);

  const sorted = [...items].sort((a, b) => {
    if (!!a.paused !== !!b.paused) return a.paused ? 1 : -1;
    return getStockMetrics(a).daysLeft - getStockMetrics(b).daysLeft;
  });

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      <header className="flex shrink-0 items-center justify-between px-5 pt-5 pb-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.3px] text-[#15201B]">
            내 품목
          </h1>
          <p className="text-[13px] text-[#5B6660]">
            총 {items.filter((i) => !i.paused).length}개 품목의 주기를 추적 중이에요
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLinkOpen(true)}
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-[12px] bg-[#1E7A50] px-3.5 text-[13px] font-bold text-white transition-colors hover:bg-[#17613F]"
        >
          <Plus className="h-4 w-4" />
          추가
        </button>
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pt-1 pb-6">
        {sorted.map((item) => {
          const m = getStockMetrics(item);
          return (
            <div
              key={item.id}
              className={`flex flex-col gap-3 rounded-[18px] border border-[#E3E6E0] bg-white p-4 transition-opacity ${
                item.paused ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <Link
                  href={`/items/${item.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F2EB] text-[#1E7A50]">
                    <ProductIcon type={item.icon} size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[15px] font-bold text-[#15201B]">
                        {item.fullName}
                      </span>
                      {item.caseType === "PRICE_UP" && (
                        <span className="shrink-0 rounded-[5px] bg-[#FBEDE3] px-1.5 py-0.5 text-[11px] font-bold text-[#9A3A0B]">
                          가격↑
                        </span>
                      )}
                      {item.caseType === "OUT_OF_STOCK" && (
                        <span className="shrink-0 rounded-[5px] bg-[#FDECEA] px-1.5 py-0.5 text-[11px] font-bold text-[#B42318]">
                          품절
                        </span>
                      )}
                      {item.paused && (
                        <span className="shrink-0 rounded-[5px] bg-[#EEF0EC] px-1.5 py-0.5 text-[11px] font-semibold text-[#5B6660]">
                          일시정지
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#5B6660]">
                      {item.mallName} · {formatWon(item.price)} · {item.cycleDays}일 주기
                    </p>
                  </div>
                  <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#A9B1AB]" />
                </Link>
              </div>

              <div className="flex items-center justify-between border-t border-[#EEF0EC] pt-2.5">
                <div className="flex items-center gap-2 text-[12.5px]">
                  <span
                    className="font-bold"
                    style={{ color: m.isUrgent ? "#B4470F" : "#1E7A50" }}
                  >
                    {m.ddayLabel}
                  </span>
                  <span className="text-[#5B6660]">
                    소진 예정 {m.depletionDateLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateItemSettings(item.id, { paused: !item.paused })
                    }
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[9px] bg-[#EEF0EC] px-2.5 text-[12px] font-semibold text-[#4A544F] hover:text-[#15201B]"
                  >
                    {item.paused ? (
                      <>
                        <Play className="h-3 w-3" /> 재개
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" /> 정지
                      </>
                    )}
                  </button>
                  <Link
                    href={`/order/${item.id}`}
                    className="inline-flex h-8 items-center rounded-[9px] bg-[#E6F2EB] px-3 text-[12px] font-bold text-[#145A3A]"
                  >
                    주문
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </main>

      <BottomNav />

      <AddByLinkSheet open={linkOpen} onClose={() => setLinkOpen(false)} />
    </div>
  );
}
