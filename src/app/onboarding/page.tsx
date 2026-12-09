"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, CreditCard, MapPin, ScanLine } from "lucide-react";
import { useRefilly } from "@/store/RefillyContext";
import { ProductIcon } from "@/components/icons/ProductIcon";
import { AddByLinkSheet } from "@/components/modals/AddByLinkSheet";

export default function OnboardingPage() {
  const router = useRouter();
  const { items, profile, completeOnboarding } = useRefilly();
  const [step, setStep] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    items.forEach((it) => {
      map[it.id] = !!it.selectedInOnboarding;
    });
    return map;
  });
  const [linkOpen, setLinkOpen] = useState(false);

  // Step 2 states
  const [pushEnabled, setPushEnabled] = useState(profile.pushEnabled);
  const [nightMute, setNightMute] = useState(profile.globalNightMute);
  const [address, setAddress] = useState(profile.address);
  const [paymentMethod, setPaymentMethod] = useState(profile.paymentMethod);

  const selectedIds = Object.keys(selected).filter((id) => selected[id]);
  const count = selectedIds.length;

  const toggleItem = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFinish = () => {
    completeOnboarding(selectedIds, {
      pushEnabled,
      globalNightMute: nightMute,
      address,
      paymentMethod,
    });
    router.push("/");
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F5F6F2]">
      {/* 상단 프로그레스 + 헤드라인 */}
      <div className="flex flex-col gap-2.5 px-5 pt-7">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" aria-label={`2단계 중 ${step}단계`}>
            <span className="h-1 w-7 rounded-[2px] bg-[#1E7A50]" />
            <span
              className={`h-1 w-7 rounded-[2px] transition-colors ${
                step === 2 ? "bg-[#1E7A50]" : "bg-[#D5DAD3]"
              }`}
            />
          </div>
          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="cursor-pointer text-[13px] font-semibold text-[#5B6660] hover:text-[#15201B]"
            >
              이전으로
            </button>
          )}
        </div>

        {step === 1 ? (
          <>
            <h1 className="mt-2 text-[26px] leading-[1.35] font-bold tracking-[-0.4px] text-[#15201B]">
              자주 사는 생필품
              <br />
              3개를 골라 주세요
            </h1>
            <div className="flex items-center gap-1.5 text-[14px] text-[#5B6660]">
              <ScanLine className="h-4 w-4 text-[#1E7A50]" />
              <span>결제 내역에서 찾았어요</span>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-[26px] leading-[1.35] font-bold tracking-[-0.4px] text-[#15201B]">
              알림과 주문 정보를
              <br />
              확인해 주세요
            </h1>
            <p className="text-[14px] text-[#5B6660]">
              떨어지기 2~3일 전 미리 물어보고 결제해요
            </p>
          </>
        )}
      </div>

      {/* 본문 영역 */}
      <div className="rf-scroll min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-4">
        {step === 1 ? (
          <div className="grid grid-cols-2 gap-3">
            {items.slice(0, 6).map((item) => {
              const on = !!selected[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={on}
                  className={`relative flex cursor-pointer flex-col items-start gap-3 rounded-[18px] border-2 bg-white p-4 text-left text-[#15201B] transition-colors ${
                    on ? "border-[#1E7A50]" : "border-white hover:border-[#D5DAD3]"
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E6F2EB] text-[#1E7A50]">
                    <ProductIcon type={item.icon} size={24} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[16px] font-bold">{item.shortName}</span>
                    <span className="text-[13px] text-[#5B6660]">
                      {item.cycleDays}일마다
                    </span>
                  </span>
                  {on ? (
                    <span className="absolute top-3.5 right-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#1E7A50]">
                      <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full border-2 border-[#C5CBC6]" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {/* 알림 권한 */}
            <div className="flex flex-col rounded-[20px] border border-[#E3E6E0] bg-white px-5 py-1">
              <div className="flex min-h-[64px] items-center justify-between gap-3 border-b border-[#EEF0EC]">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#E6F2EB] text-[#1E7A50]">
                    <Bell className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold">소진 전 알림 받기</p>
                    <p className="text-[12px] text-[#5B6660]">승인 없이는 자동 결제되지 않아요</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pushEnabled}
                  onClick={() => setPushEnabled((v) => !v)}
                  className={`flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors ${
                    pushEnabled ? "justify-end bg-[#1E7A50]" : "justify-start bg-[#C5CBC6]"
                  }`}
                >
                  <span className="h-[26px] w-[26px] rounded-full bg-white shadow-sm" />
                </button>
              </div>
              <div className="flex min-h-[64px] items-center justify-between gap-3">
                <div>
                  <p className="text-[15px] font-semibold">밤에는 알림 끄기</p>
                  <p className="text-[12px] text-[#5B6660]">22:00 ~ 08:00 사이 무음 처리</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={nightMute}
                  onClick={() => setNightMute((v) => !v)}
                  className={`flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors ${
                    nightMute ? "justify-end bg-[#1E7A50]" : "justify-start bg-[#C5CBC6]"
                  }`}
                >
                  <span className="h-[26px] w-[26px] rounded-full bg-white shadow-sm" />
                </button>
              </div>
            </div>

            {/* 기본 배송지 & 결제수단 */}
            <div className="flex flex-col gap-3 rounded-[20px] border border-[#E3E6E0] bg-white p-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1E7A50]" />
                <div className="flex-1">
                  <p className="text-[12px] font-semibold text-[#5B6660]">기본 배송지</p>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-[#E3E6E0] bg-[#F5F6F2] px-3 py-2 text-[14px] font-semibold text-[#15201B] outline-none focus:border-[#1E7A50]"
                  />
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-[#EEF0EC] pt-3">
                <CreditCard className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1E7A50]" />
                <div className="flex-1">
                  <p className="text-[12px] font-semibold text-[#5B6660]">결제 방식</p>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-[#E3E6E0] bg-[#F5F6F2] px-3 py-2 text-[14px] font-semibold text-[#15201B] outline-none focus:border-[#1E7A50]"
                  >
                    <option value="현대카드 (1234) · 원클릭 빌링">
                      현대카드 (1234) · 원클릭 빌링
                    </option>
                    <option value="카카오페이 · 쇼핑몰 딥링크 이동">
                      카카오페이 · 쇼핑몰 딥링크 이동
                    </option>
                    <option value="토스페이 · 간편 결제">토스페이 · 간편 결제</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-[16px] bg-[#E6F2EB] px-4 py-3 text-[13px] font-semibold text-[#145A3A]">
              선택한 {count}개 품목의 소비 주기를 지금부터 추적해요
            </div>
          </div>
        )}
      </div>

      {/* 하단 CTA */}
      <div className="flex flex-col gap-1.5 px-5 pt-3 pb-7">
        {step === 1 ? (
          <>
            <button
              type="button"
              disabled={count === 0}
              onClick={() => setStep(2)}
              className={`flex h-14 items-center justify-center rounded-[16px] text-[17px] font-bold text-white transition-colors ${
                count > 0
                  ? "cursor-pointer bg-[#1E7A50] hover:bg-[#17613F]"
                  : "cursor-not-allowed bg-[#A9B1AB]"
              }`}
            >
              {count > 0 ? `${count}개로 시작하기` : "품목을 골라 주세요"}
            </button>
            <button
              type="button"
              onClick={() => setLinkOpen(true)}
              className="flex h-11 cursor-pointer items-center justify-center text-[14px] font-semibold text-[#4A544F] hover:text-[#15201B]"
            >
              링크로 직접 추가
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="flex h-14 cursor-pointer items-center justify-center rounded-[16px] bg-[#1E7A50] text-[17px] font-bold text-white transition-colors hover:bg-[#17613F]"
          >
            리필리 시작하기
          </button>
        )}
      </div>

      <AddByLinkSheet
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        onAdded={() => router.push("/")}
      />
    </div>
  );
}
