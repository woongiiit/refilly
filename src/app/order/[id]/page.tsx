"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useRefilly } from "@/store/RefillyContext";
import { CaseANormal } from "@/components/order/CaseANormal";
import { CaseBPriceUp } from "@/components/order/CaseBPriceUp";
import { CaseDOutOfStock } from "@/components/order/CaseDOutOfStock";

function OrderItemContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { getItem } = useRefilly();
  const item = getItem(params.id);

  if (!item) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#F5F6F2] p-6 text-center">
        <p className="text-[16px] font-bold text-[#15201B]">
          주문할 품목을 찾을 수 없어요
        </p>
        <Link
          href="/"
          className="rounded-[14px] bg-[#1E7A50] px-5 py-3 text-[14px] font-bold text-white"
        >
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const forcedCase = searchParams.get("case");
  const effectiveCase = forcedCase ?? item.caseType;

  if (effectiveCase === "PRICE_UP") {
    return <CaseBPriceUp item={item} />;
  }
  if (effectiveCase === "OUT_OF_STOCK") {
    return <CaseDOutOfStock item={item} />;
  }
  return <CaseANormal item={item} />;
}

export default function OrderItemPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#F5F6F2] text-[14px] text-[#5B6660]">
          불러오는 중...
        </div>
      }
    >
      <OrderItemContent />
    </Suspense>
  );
}
