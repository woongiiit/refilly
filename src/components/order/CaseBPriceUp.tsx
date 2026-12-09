"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { formatWon } from "@/domain/cycleEngine";
import type { UserItem } from "@/domain/types";
import { useRefilly } from "@/store/RefillyContext";

export function CaseBPriceUp({ item }: { item: UserItem }) {
  const router = useRouter();
  const { placeOrder } = useRefilly();
  const malls = item.mallOptions ?? [
    {
      id: "existing",
      name: item.mallName,
      tag: "기존",
      tagVariant: "existing" as const,
      shipLabel: "무료배송, 내일 도착",
      shipWarn: false,
      price: item.price,
      shippingFee: item.shippingFee,
      totalPrice: item.price + item.shippingFee,
      etaLabel: item.etaLabel,
      url: item.productUrl,
    },
  ];

  const [selectedId, setSelectedId] = useState(malls[0].id);
  const currentMall = malls.find((m) => m.id === selectedId) ?? malls[0];
  const baselineTotal = item.price + item.shippingFee;

  const handleOrder = () => {
    placeOrder({
      itemId: item.id,
      switchToMall: currentMall,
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
        <span className="text-[16px] font-bold text-[#15201B]">가격 변동</span>
        <span className="w-11" />
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto px-5 pt-2 pb-4">
        {/* 가격 상승 요약 카드 */}
        <section className="flex flex-col gap-3.5 rounded-[22px] border border-[#E3E6E0] bg-white px-5 py-[22px]">
          <div className="flex items-center justify-between">
            <h1 className="text-[20px] font-bold text-[#15201B]">
              {item.fullName}
            </h1>
            <span className="rounded-full bg-[#FBEDE3] px-2.5 py-1 text-[13px] font-bold text-[#9A3A0B]">
              +{item.priceIncreasePct ?? 12}%
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] text-[#5B6660] line-through">
              {formatWon(item.previousPrice)}
            </span>
            <ArrowRight className="h-[18px] w-[18px] text-[#8A948E]" />
            <span className="text-[30px] font-bold tracking-[-0.6px] text-[#B4470F]">
              {formatWon(item.price)}
            </span>
          </div>
          <span className="text-[13px] text-[#5B6660]">
            {item.mallName}, 평소 구매처
          </span>
        </section>

        {/* 더 싼 곳 비교 리스트 */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[16px] font-bold text-[#15201B]">
              더 싼 곳을 찾았어요
            </h2>
            <span className="text-[12px] text-[#5B6660]">배송비 포함</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {malls.map((m) => {
              const on = m.id === selectedId;
              const savings = baselineTotal - m.totalPrice;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  aria-pressed={on}
                  className={`flex min-h-[72px] w-full cursor-pointer items-center gap-3.5 rounded-[16px] border-2 bg-white px-4 py-3 text-left text-[#15201B] transition-colors ${
                    on ? "border-[#1E7A50]" : "border-white hover:border-[#D5DAD3]"
                  }`}
                >
                  <span
                    className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2"
                    style={{ borderColor: on ? "#1E7A50" : "#A9B1AB" }}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: on ? "#1E7A50" : "transparent",
                      }}
                    />
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="flex items-center gap-1.5">
                      <span className="text-[16px] font-bold">{m.name}</span>
                      {m.tag && (
                        <span
                          className="rounded-[5px] px-[7px] py-[1px] text-[11.5px] font-bold"
                          style={{
                            backgroundColor:
                              m.tagVariant === "best" ? "#E6F2EB" : "#EEF0EC",
                            color:
                              m.tagVariant === "best" ? "#145A3A" : "#4A544F",
                          }}
                        >
                          {m.tag}
                        </span>
                      )}
                    </span>
                    <span
                      className="text-[12.5px] font-semibold"
                      style={{ color: m.shipWarn ? "#B4470F" : "#5B6660" }}
                    >
                      {m.shipLabel}
                    </span>
                  </span>

                  <span className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="text-[17px] font-bold">
                      {formatWon(m.totalPrice)}
                    </span>
                    {savings > 0 && (
                      <span className="text-[12.5px] font-bold text-[#1E7A50]">
                        {formatWon(savings)} 절약
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="flex shrink-0 flex-col gap-1.5 px-5 pt-3 pb-[26px]">
        <button
          type="button"
          onClick={handleOrder}
          className="flex h-14 cursor-pointer items-center justify-center rounded-[16px] bg-[#1E7A50] text-[17px] font-bold text-white transition-colors hover:bg-[#17613F]"
        >
          {currentMall.tagVariant === "existing"
            ? `기존 ${currentMall.name}에서 결제`
            : `${currentMall.name}에서 결제`}
          , {formatWon(currentMall.totalPrice)}
        </button>
        <Link
          href="/"
          className="flex h-11 items-center justify-center text-[14px] font-semibold text-[#4A544F] hover:text-[#15201B]"
        >
          나중에 볼게요
        </Link>
      </footer>
    </div>
  );
}
