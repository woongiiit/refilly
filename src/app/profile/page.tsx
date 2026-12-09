"use client";

import React from "react";
import Link from "next/link";
import { Bell, CreditCard, MapPin, RotateCcw, Sparkles } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import { BottomNav } from "@/components/layout/BottomNav";

export default function ProfilePage() {
  const { profile, items, updateProfile, resetDemo } = useRefilly();
  const restockWatchItems = items.filter((it) => it.restockWatch);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      <header className="shrink-0 px-5 pt-5 pb-3">
        <h1 className="text-[22px] font-bold tracking-[-0.3px] text-[#15201B]">
          내 정보
        </h1>
        <p className="text-[13px] text-[#5B6660]">
          {profile.name}님의 자동 주문 및 알림 환경이에요
        </p>
      </header>

      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-6">
        {/* 배송지 & 결제수단 */}
        <section className="flex flex-col gap-3 rounded-[20px] border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1E7A50]" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#5B6660]">기본 배송지</p>
              <p className="mt-0.5 text-[14.5px] font-semibold text-[#15201B]">
                {profile.address}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 border-t border-[#EEF0EC] pt-3">
            <CreditCard className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1E7A50]" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#5B6660]">결제 수단</p>
              <p className="mt-0.5 text-[14.5px] font-semibold text-[#15201B]">
                {profile.paymentMethod}
              </p>
            </div>
          </div>
        </section>

        {/* 전역 알림 설정 */}
        <section className="flex flex-col rounded-[20px] border border-[#E3E6E0] bg-white px-5 py-1">
          <div className="flex min-h-[60px] items-center justify-between border-b border-[#EEF0EC]">
            <div>
              <p className="text-[15px] font-semibold text-[#15201B]">푸시 알림</p>
              <p className="text-[12px] text-[#5B6660]">소진 임박·가격 상승·특가 알림</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.pushEnabled}
              onClick={() => updateProfile({ pushEnabled: !profile.pushEnabled })}
              className={`flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors ${
                profile.pushEnabled
                  ? "justify-end bg-[#1E7A50]"
                  : "justify-start bg-[#C5CBC6]"
              }`}
            >
              <span className="h-[26px] w-[26px] rounded-full bg-white shadow-sm" />
            </button>
          </div>
          <div className="flex min-h-[60px] items-center justify-between">
            <div>
              <p className="text-[15px] font-semibold text-[#15201B]">
                야간 방해금지 ({profile.quietStart}~{profile.quietEnd})
              </p>
              <p className="text-[12px] text-[#5B6660]">밤 시간대 알림을 아침으로 지연</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.globalNightMute}
              onClick={() =>
                updateProfile({ globalNightMute: !profile.globalNightMute })
              }
              className={`flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors ${
                profile.globalNightMute
                  ? "justify-end bg-[#1E7A50]"
                  : "justify-start bg-[#C5CBC6]"
              }`}
            >
              <span className="h-[26px] w-[26px] rounded-full bg-white shadow-sm" />
            </button>
          </div>
        </section>

        {/* 재입고 감시 중 품목 */}
        <section className="flex flex-col gap-2.5 rounded-[20px] border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#1E7A50]" />
            <h2 className="text-[15px] font-bold text-[#15201B]">
              재입고 알림 감시 ({restockWatchItems.length})
            </h2>
          </div>
          {restockWatchItems.length === 0 ? (
            <p className="text-[13px] text-[#5B6660]">
              현재 품절로 감시 중인 상품이 없어요.
            </p>
          ) : (
            restockWatchItems.map((it) => (
              <Link
                key={it.id}
                href={`/order/${it.id}`}
                className="flex items-center justify-between rounded-[12px] bg-[#F5F6F2] px-3.5 py-2.5 text-[13.5px]"
              >
                <span className="font-semibold text-[#15201B]">{it.fullName}</span>
                <span className="font-bold text-[#1E7A50]">재입고 감시 중</span>
              </Link>
            ))
          )}
        </section>

        {/* 온보딩 체험 & 데모 초기화 */}
        <section className="flex flex-col gap-2">
          <Link
            href="/onboarding"
            className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-[#E6F2EB] text-[14px] font-bold text-[#145A3A]"
          >
            <Sparkles className="h-4 w-4" />
            온보딩(자동 스캔 등록) 다시 체험하기
          </Link>
          <button
            type="button"
            onClick={resetDemo}
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[#E3E6E0] bg-white text-[14px] font-semibold text-[#5B6660] hover:text-[#B42318]"
          >
            <RotateCcw className="h-4 w-4" />
            데모 데이터 초기 상태로 되돌리기
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
