"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { formatWon, getStockMetrics } from "@/domain/cycleEngine";
import type { UserItem } from "@/domain/types";
import { useRefilly } from "@/store/RefillyContext";
import { ProductIcon } from "@/components/icons/ProductIcon";

export function CaseANormal({ item }: { item: UserItem }) {
  const router = useRouter();
  const { snoozeItem, markEarlyDepletion, placeOrder } = useRefilly();
  const [feedback, setFeedback] = useState<{
    mode: "snooze" | "early";
    title: string;
    body: string;
  } | null>(null);

  const metrics = getStockMetrics(item);

  const handleSnooze = () => {
    const res = snoozeItem(item.id, 5);
    if (res) {
      setFeedback({ mode: "snooze", title: res.title, body: res.body });
    }
  };

  const handleEarly = () => {
    const res = markEarlyDepletion(item.id);
    if (res) {
      setFeedback({ mode: "early", title: res.title, body: res.body });
    }
  };

  const handleOrder = () => {
    placeOrder({ itemId: item.id, method: "바로 결제" });
    router.push("/order/complete");
  };

  const pillText =
    metrics.daysLeft > 0
      ? `${metrics.daysLeft}일 뒤 떨어져요`
      : metrics.daysLeft === 0
      ? "오늘 떨어져요"
      : `${Math.abs(metrics.daysLeft)}일 지났어요`;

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
        <span className="text-[16px] font-bold text-[#15201B]">주문 확인</span>
        <span className="w-11" />
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-5 pt-2 pb-4">
        {/* 상품 메인 카드 */}
        <section className="flex flex-col items-center gap-3.5 rounded-[22px] border border-[#E3E6E0] bg-white px-5 pt-7 pb-6 text-center">
          <span className="rounded-full bg-[#FBEDE3] px-3 py-[5px] text-[13px] font-bold text-[#9A3A0B]">
            {pillText}
          </span>
          <span className="flex h-[88px] w-[88px] items-center justify-center rounded-[24px] bg-[#E6F2EB] text-[#1E7A50]">
            <ProductIcon type={item.icon} size={44} strokeWidth={1.6} />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-[22px] font-bold tracking-[-0.3px] text-[#15201B]">
              {item.fullName}
            </h1>
            <span className="text-[14px] text-[#5B6660]">
              {item.mallName}, 평소 구매처
            </span>
          </div>
          <span className="text-[34px] font-bold tracking-[-0.8px] text-[#15201B]">
            {formatWon(item.price)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E7A50]">
            <Check className="h-[15px] w-[15px]" strokeWidth={2.6} />
            평소 가격 그대로
          </span>
        </section>

        {/* 핵심 3지표 */}
        <section className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-1 rounded-[16px] border border-[#E3E6E0] bg-white px-3 py-3.5">
            <span className="text-[12px] text-[#5B6660]">도착</span>
            <span className="text-[15px] font-bold text-[#15201B]">
              {item.etaLabel}
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-[16px] border border-[#E3E6E0] bg-white px-3 py-3.5">
            <span className="text-[12px] text-[#5B6660]">배송비</span>
            <span className="text-[15px] font-bold text-[#15201B]">
              {item.shippingFee === 0 ? "무료" : formatWon(item.shippingFee)}
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-[16px] border border-[#E3E6E0] bg-white px-3 py-3.5">
            <span className="text-[12px] text-[#5B6660]">
              {item.unitTypeLabel}
            </span>
            <span className="text-[15px] font-bold text-[#15201B]">
              {formatWon(item.unitPrice)}
            </span>
          </div>
        </section>

        {/* 피드백 토스트 카드 */}
        {feedback && (
          <div className="flex items-center gap-3 rounded-[16px] bg-[#15201B] px-4 py-3.5 text-white">
            <Check className="h-5 w-5 shrink-0 text-[#7FD4A8]" strokeWidth={2.6} />
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-bold">{feedback.title}</span>
              <span className="text-[12.5px] text-[#C5CBC6]">{feedback.body}</span>
            </div>
          </div>
        )}
      </main>

      {/* 하단 액션 버튼 */}
      <footer className="flex shrink-0 flex-col gap-2 px-5 pt-3 pb-[26px]">
        <button
          type="button"
          onClick={handleOrder}
          className="flex h-14 cursor-pointer items-center justify-center rounded-[16px] bg-[#1E7A50] text-[17px] font-bold text-white transition-colors hover:bg-[#17613F]"
        >
          바로 결제
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSnooze}
            aria-pressed={feedback?.mode === "snooze"}
            className="h-12 flex-1 cursor-pointer rounded-[14px] bg-[#E8EBE5] text-[14px] font-semibold text-[#15201B] transition-colors hover:bg-[#DDE2DA]"
          >
            5일 미루기
          </button>
          <button
            type="button"
            onClick={handleEarly}
            aria-pressed={feedback?.mode === "early"}
            className="h-12 flex-1 cursor-pointer rounded-[14px] bg-[#E8EBE5] text-[14px] font-semibold text-[#15201B] transition-colors hover:bg-[#DDE2DA]"
          >
            벌써 다 썼어요
          </button>
        </div>
      </footer>
    </div>
  );
}
