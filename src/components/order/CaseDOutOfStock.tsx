"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronLeft } from "lucide-react";
import { formatWon } from "@/domain/cycleEngine";
import type { UserItem } from "@/domain/types";
import { useRefilly } from "@/store/RefillyContext";
import { ProductIcon } from "@/components/icons/ProductIcon";
import { AddByLinkSheet } from "@/components/modals/AddByLinkSheet";

export function CaseDOutOfStock({ item }: { item: UserItem }) {
  const router = useRouter();
  const { placeOrder } = useRefilly();
  const alternatives = item.alternatives ?? [];
  const [selectedRank, setSelectedRank] = useState(alternatives[0]?.rank ?? 1);
  const [mode, setMode] = useState<"once" | "switch">("once");
  const [linkOpen, setLinkOpen] = useState(false);

  const currentAlt =
    alternatives.find((a) => a.rank === selectedRank) ?? alternatives[0];

  const handleOrder = () => {
    if (!currentAlt) return;
    placeOrder({
      itemId: item.id,
      selectedAlt: currentAlt,
      altMode: mode,
    });
    router.push("/order/complete");
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      <header className="flex shrink-0 items-center justify-between px-2 py-2.5">
        <Link
          href="/"
          aria-label="홈으로 돌아가기"
          className="flex h-11 w-11 items-center justify-center text-[#15201B]"
        >
          <ChevronLeft className="h-[22px] w-[22px]" />
        </Link>
        <span className="text-[16px] font-bold text-[#15201B]">대체품 추천</span>
        <span className="w-11" />
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto px-5 pt-2 pb-4">
        {/* 품절 상태 + 재입고 알림 */}
        <section className="flex items-center gap-3.5 rounded-[22px] border border-[#E3E6E0] bg-white p-[18px]">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-[#FDECEA] text-[#B42318]">
            <ProductIcon type={item.icon} size={28} strokeWidth={1.8} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[19px] font-bold text-[#15201B]">
                {item.shortName}
              </h1>
              <span className="rounded-[6px] bg-[#FDECEA] px-2 py-0.5 text-[12px] font-bold text-[#B42318]">
                품절
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E7A50]">
              <Bell className="h-3.5 w-3.5" strokeWidth={2.2} />
              재입고되면 알려드려요
            </span>
          </div>
          <span className="flex shrink-0 flex-col items-end gap-[1px]">
            <span className="text-[11.5px] text-[#5B6660]">기존</span>
            <span className="text-[14px] font-bold text-[#15201B]">
              {item.unitTypeLabel} {formatWon(item.unitPrice)}
            </span>
          </span>
        </section>

        {/* 비슷한 상품 3개 */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[16px] font-bold text-[#15201B]">
            비슷한 상품 {alternatives.length}개
          </h2>

          <div className="flex flex-col gap-2.5">
            {alternatives.map((alt) => {
              const on = alt.rank === selectedRank;
              const isCheaper = alt.diffPct < 0;
              return (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => setSelectedRank(alt.rank)}
                  aria-pressed={on}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[16px] border-2 bg-white px-4 py-3.5 text-left text-[#15201B] transition-colors ${
                    on ? "border-[#1E7A50]" : "border-white hover:border-[#D5DAD3]"
                  }`}
                >
                  <span
                    className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                    style={{
                      backgroundColor: on ? "#1E7A50" : "#EEF0EC",
                      color: on ? "#FFFFFF" : "#4A544F",
                    }}
                  >
                    {alt.rank}
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[15px] font-bold">
                        {alt.name}
                      </span>
                      {alt.isAd && (
                        <span className="rounded-[4px] border border-[#A9B1AB] px-[5px] text-[10.5px] font-semibold text-[#4A544F]">
                          광고
                        </span>
                      )}
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      <span className="rounded-[6px] bg-[#E6F2EB] px-[7px] py-0.5 text-[11.5px] font-semibold text-[#145A3A]">
                        일치 {alt.matchPct}%
                      </span>
                      <span className="rounded-[6px] bg-[#EEF0EC] px-[7px] py-0.5 text-[11.5px] font-semibold text-[#4A544F]">
                        {alt.mall}, {alt.etaLabel}
                      </span>
                    </span>
                  </span>

                  <span className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="text-[16px] font-bold">{alt.unitLabel}</span>
                    <span
                      className="text-[12px] font-bold"
                      style={{ color: isCheaper ? "#1E7A50" : "#B4470F" }}
                    >
                      {Math.abs(alt.diffPct)}% {isCheaper ? "저렴" : "비쌈"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 이번 한 번만 vs 앞으로 계속 세그먼트 토글 */}
        <section className="flex flex-col gap-2">
          <div className="flex gap-1 rounded-[14px] bg-[#E8EBE5] p-1">
            <button
              type="button"
              onClick={() => setMode("once")}
              aria-pressed={mode === "once"}
              className={`h-11 flex-1 cursor-pointer rounded-[11px] text-[14px] text-[#15201B] transition-colors ${
                mode === "once" ? "bg-white font-bold shadow-xs" : "font-medium"
              }`}
            >
              이번 한 번만
            </button>
            <button
              type="button"
              onClick={() => setMode("switch")}
              aria-pressed={mode === "switch"}
              className={`h-11 flex-1 cursor-pointer rounded-[11px] text-[14px] text-[#15201B] transition-colors ${
                mode === "switch" ? "bg-white font-bold shadow-xs" : "font-medium"
              }`}
            >
              앞으로 계속
            </button>
          </div>
          <span className="text-center text-[12.5px] text-[#5B6660]">
            {mode === "once"
              ? "재입고되면 원래 상품으로 돌아가요"
              : "이 상품을 기본 구매처로 바꿔요"}
          </span>
        </section>
      </main>

      <footer className="flex shrink-0 flex-col gap-1.5 px-5 pt-3 pb-[26px]">
        <button
          type="button"
          disabled={!currentAlt}
          onClick={handleOrder}
          className="flex h-14 cursor-pointer items-center justify-center rounded-[16px] bg-[#1E7A50] text-[17px] font-bold text-white transition-colors hover:bg-[#17613F]"
        >
          {currentAlt ? `${formatWon(currentAlt.price)} 주문하기` : "주문하기"}
        </button>
        <button
          type="button"
          onClick={() => setLinkOpen(true)}
          className="flex h-11 cursor-pointer items-center justify-center text-[14px] font-semibold text-[#4A544F] hover:text-[#15201B]"
        >
          링크로 직접 등록
        </button>
      </footer>

      <AddByLinkSheet
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        onAdded={() => router.push("/items")}
      />
    </div>
  );
}
