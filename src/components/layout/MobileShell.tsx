"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";

interface MobileShellProps {
  children: React.ReactNode;
}

const QUICK_SCREENS = [
  { label: "01 온보딩", href: "/onboarding" },
  { label: "02 홈", href: "/" },
  { label: "03 상세(화장지)", href: "/items/tp" },
  { label: "04 CASE A", href: "/order/tp" },
  { label: "05 CASE B", href: "/order/det" },
  { label: "06 CASE D", href: "/order/wipe" },
  { label: "07 완료", href: "/order/complete" },
];

export function MobileShell({ children }: MobileShellProps) {
  const pathname = usePathname();
  const { resetDemo } = useRefilly();

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#E9ECE6] md:py-6">
      {/* 데스크톱 프리뷰 전용 퀵 점프 툴바 (모바일 뷰포트에서는 숨김) */}
      <div className="mb-3 hidden max-w-[720px] flex-wrap items-center justify-center gap-1.5 px-4 md:flex">
        {QUICK_SCREENS.map((s) => {
          const isActive = pathname === s.href;
          return (
            <Link
              key={s.href}
              href={s.href}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#1E7A50] text-white"
                  : "bg-white/80 text-[#4A544F] hover:bg-white hover:text-[#15201B]"
              }`}
            >
              {s.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={resetDemo}
          title="초기 데모 상태로 리셋"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#5B6660] transition-colors hover:bg-white hover:text-[#B42318]"
        >
          <RotateCcw className="h-3 w-3" />
          초기화
        </button>
      </div>

      {/* 390×844 기준 모바일 앱 컨테이너 */}
      <div className="relative flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#F5F6F2] text-[#15201B] md:h-[844px] md:w-[390px] md:rounded-[28px] md:border md:border-[#D9DDD5] md:shadow-[0_12px_40px_rgba(21,32,27,0.12)]">
        {children}
      </div>
    </div>
  );
}
