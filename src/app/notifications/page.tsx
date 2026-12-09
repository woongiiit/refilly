"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useRefilly();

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
        <h1 className="text-[16px] font-bold text-[#15201B]">알림</h1>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="cursor-pointer px-3 text-[13px] font-semibold text-[#1E7A50]"
        >
          모두 읽음
        </button>
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-5 pt-2 pb-7">
        {notifications.map((n) => {
          const badge =
            n.caseType === "OUT_OF_STOCK"
              ? { label: "품절", bg: "#FDECEA", fg: "#B42318" }
              : n.caseType === "PRICE_UP"
              ? { label: "가격 상승", bg: "#FBEDE3", fg: "#9A3A0B" }
              : n.caseType === "DEAL"
              ? { label: "특가", bg: "#E8F0FB", fg: "#1D55A8" }
              : { label: "소진 임박", bg: "#E6F2EB", fg: "#145A3A" };

          return (
            <Link
              key={n.id}
              href={n.href}
              onClick={() => markNotificationRead(n.id)}
              className={`flex flex-col gap-2 rounded-[18px] border p-4 transition-colors ${
                n.read
                  ? "border-[#E3E6E0] bg-white/70"
                  : "border-[#1E7A50]/30 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className="rounded-[5px] px-2 py-0.5 text-[11.5px] font-bold"
                    style={{ backgroundColor: badge.bg, color: badge.fg }}
                  >
                    {badge.label}
                  </span>
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-[#C2410C]" />
                  )}
                </div>
                <span className="text-[12px] text-[#5B6660]">{n.timeAgo}</span>
              </div>
              <p className="text-[15px] font-bold text-[#15201B]">{n.title}</p>
              <p className="text-[13px] leading-[1.45] text-[#5B6660]">
                {n.body}
              </p>
            </Link>
          );
        })}
      </main>
    </div>
  );
}
