"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import {
  evaluateCycleHistory,
  formatWon,
  getStockMetrics,
} from "@/domain/cycleEngine";
import type { OrderMethodTag } from "@/domain/types";

function getMethodBadgeStyle(how: OrderMethodTag) {
  switch (how) {
    case "바로 결제":
    case "최저가 전환":
    case "구매처 전환":
      return { bg: "#E6F2EB", fg: "#145A3A" };
    case "특가 2팩":
    case "특가 미리구매":
      return { bg: "#E8F0FB", fg: "#1D55A8" };
    default:
      return { bg: "#EEF0EC", fg: "#4A544F" };
  }
}

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const { getItem, updateItemSettings } = useRefilly();
  const item = getItem(params.id);

  if (!item) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#F5F6F2] p-6 text-center">
        <p className="text-[16px] font-bold text-[#15201B]">품목을 찾을 수 없어요</p>
        <Link
          href="/"
          className="rounded-[14px] bg-[#1E7A50] px-5 py-3 text-[14px] font-bold text-white"
        >
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const metrics = getStockMetrics(item);
  const { evaluated: bars } = evaluateCycleHistory(item.cycleHistory);
  const maxBarDays = Math.max(42, ...bars.map((b) => b.days));

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      {/* 상단 내비게이션 */}
      <header className="flex shrink-0 items-center justify-between px-2 py-2.5">
        <Link
          href="/"
          aria-label="홈으로 돌아가기"
          className="flex h-11 w-11 items-center justify-center text-[#15201B]"
        >
          <ChevronLeft className="h-[22px] w-[22px]" />
        </Link>
        <h1 className="text-[16px] font-bold text-[#15201B]">{item.fullName}</h1>
        <span className="w-11" />
      </header>

      {/* 스크롤 본문 */}
      <main className="rf-scroll flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-5 pt-1 pb-7">
        {/* 소진까지 카드 */}
        <section className="flex flex-col gap-4 rounded-[20px] border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] text-[#5B6660]">소진까지</span>
              <span
                className="text-[40px] leading-[1.1] font-bold tracking-[-1px]"
                style={{ color: metrics.isUrgent ? "#B4470F" : "#1E7A50" }}
              >
                {metrics.ddayLabel}
              </span>
            </div>
            <span className="text-[14px] font-semibold text-[#4A544F]">
              {metrics.depletionDateLabel}
            </span>
          </div>

          <span className="block h-2 overflow-hidden rounded-[4px] bg-[#EEF0EC]">
            <span
              className="block h-2 rounded-[4px] transition-all"
              style={{
                width: `${metrics.remainingPct}%`,
                backgroundColor: metrics.isUrgent ? "#D2691E" : "#1E7A50",
              }}
            />
          </span>

          <Link
            href={`/order/${item.id}`}
            className="flex h-[50px] items-center justify-center rounded-[14px] bg-[#1E7A50] text-[15px] font-bold text-white transition-colors hover:bg-[#17613F]"
          >
            지금 주문하기
          </Link>
        </section>

        {/* 구매 주기 학습 차트 */}
        <section className="flex flex-col gap-4 rounded-[20px] border border-[#E3E6E0] bg-white p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-bold text-[#15201B]">구매 주기</h2>
            <span className="text-[26px] font-bold tracking-[-0.5px] text-[#15201B]">
              {item.cycleDays}일
            </span>
          </div>

          <div
            className="flex min-h-[124px] items-end gap-2.5"
            role="img"
            aria-label={`최근 ${bars.length}회 구매 간격 차트`}
          >
            {bars.map((bar, idx) => {
              const heightPx = Math.max(
                24,
                Math.round((bar.days / maxBarDays) * 80)
              );
              return (
                <div
                  key={`${bar.month}-${idx}`}
                  className="flex flex-1 flex-col items-center gap-[5px]"
                  title={bar.reason ? `${bar.days}일 (${bar.reason} · 학습 제외)` : `${bar.days}일`}
                >
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: bar.isOutlier ? "#5B6660" : "#15201B" }}
                  >
                    {bar.isOutlier ? "제외" : `${bar.days}일`}
                  </span>
                  <span
                    className="block w-full max-w-[28px] rounded-t-[6px] rounded-b-[2px] transition-all"
                    style={{
                      height: `${heightPx}px`,
                      backgroundColor: bar.isOutlier ? "#FFFFFF" : "#1E7A50",
                      border: bar.isOutlier ? "1.5px dashed #A9B1AB" : "none",
                    }}
                  />
                  <span className="text-[11px] text-[#5B6660]">{bar.month}</span>
                </div>
              );
            })}
          </div>
          {bars.some((b) => b.isOutlier) && (
            <p className="text-[12px] text-[#5B6660]">
              특가 대량구매 등 비정상 간격은 평균 학습에서 자동으로 제외해요.
            </p>
          )}
        </section>

        {/* 알림 시점 & 야간 알림 설정 */}
        <section className="flex flex-col rounded-[20px] border border-[#E3E6E0] bg-white px-5 py-1">
          <div className="flex min-h-[64px] items-center justify-between gap-2.5 border-b border-[#EEF0EC]">
            <span className="text-[15px] font-semibold text-[#15201B]">
              알림 시점
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label="하루 줄이기"
                onClick={() =>
                  updateItemSettings(item.id, {
                    leadDays: Math.max(1, item.leadDays - 1),
                  })
                }
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] bg-[#EEF0EC] text-[20px] text-[#15201B]"
              >
                −
              </button>
              <span className="min-w-[68px] text-center text-[15px] font-bold text-[#15201B]">
                소진 {item.leadDays}일 전
              </span>
              <button
                type="button"
                aria-label="하루 늘리기"
                onClick={() =>
                  updateItemSettings(item.id, {
                    leadDays: Math.min(5, item.leadDays + 1),
                  })
                }
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] bg-[#EEF0EC] text-[20px] text-[#15201B]"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex min-h-[64px] items-center justify-between gap-2.5">
            <span className="text-[15px] font-semibold text-[#15201B]">
              밤에는 알림 끄기
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={item.nightMute}
              aria-label="밤에는 알림 끄기"
              onClick={() =>
                updateItemSettings(item.id, { nightMute: !item.nightMute })
              }
              className={`flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors ${
                item.nightMute
                  ? "justify-end bg-[#1E7A50]"
                  : "justify-start bg-[#C5CBC6]"
              }`}
            >
              <span className="h-[26px] w-[26px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />
            </button>
          </div>
        </section>

        {/* 구매 이력 */}
        <section className="flex flex-col rounded-[20px] border border-[#E3E6E0] bg-white px-5 py-2">
          <h2 className="pt-2.5 pb-1.5 text-[15px] font-bold text-[#15201B]">
            구매 이력
          </h2>
          {item.purchaseLogs.length === 0 ? (
            <p className="border-t border-[#EEF0EC] py-4 text-[13px] text-[#5B6660]">
              아직 구매 이력이 없어요. 첫 주문 후 주기가 자동 학습돼요.
            </p>
          ) : (
            item.purchaseLogs.map((log) => {
              const badge = getMethodBadgeStyle(log.how);
              return (
                <div
                  key={log.id}
                  className="flex min-h-[48px] items-center gap-2.5 border-t border-[#EEF0EC]"
                >
                  <span className="w-[52px] shrink-0 text-[14px] font-semibold text-[#15201B]">
                    {log.date}
                  </span>
                  <span
                    className="rounded-[6px] px-2 py-0.5 text-[12px] font-semibold"
                    style={{ backgroundColor: badge.bg, color: badge.fg }}
                  >
                    {log.how}
                  </span>
                  <span className="ml-auto text-[14px] font-semibold text-[#15201B]">
                    {formatWon(log.price)}
                  </span>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
