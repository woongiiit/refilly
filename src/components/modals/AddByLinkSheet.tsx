"use client";

import React, { useState } from "react";
import { X, Link2, Sparkles } from "lucide-react";
import { parseProductUrlPreview, formatWon } from "@/domain/cycleEngine";
import { useRefilly } from "@/store/RefillyContext";
import { ProductIcon } from "@/components/icons/ProductIcon";

interface AddByLinkSheetProps {
  open: boolean;
  onClose: () => void;
  onAdded?: (itemId: string) => void;
}

const SAMPLE_URLS = [
  { label: "쿠팡 생수", url: "https://www.coupang.com/vp/products/water-2l-12" },
  { label: "네이버 화장지", url: "https://smartstore.naver.com/shop/tissue-30roll" },
  { label: "컬리 물티슈", url: "https://www.kurly.com/goods/wipe-10pack" },
];

export function AddByLinkSheet({ open, onClose, onAdded }: AddByLinkSheetProps) {
  const { addCustomItem } = useRefilly();
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<ReturnType<typeof parseProductUrlPreview> | null>(null);
  const [cycleDays, setCycleDays] = useState(21);

  if (!open) return null;

  const handleAnalyze = (inputUrl: string) => {
    const trimmed = inputUrl.trim();
    if (!trimmed) return;
    const parsed = parseProductUrlPreview(trimmed);
    setPreview(parsed);
    setCycleDays(parsed.suggestedCycle);
  };

  const handleSubmit = () => {
    if (!preview) return;
    const created = addCustomItem({
      shortName: preview.shortName,
      fullName: preview.fullName,
      mallName: preview.mallName,
      productUrl: url.trim() || "https://mall-a.example.com/custom",
      price: preview.price,
      unitTypeLabel: preview.unitTypeLabel,
      unitPrice: preview.unitPrice,
      cycleDays,
      icon: preview.icon,
    });
    setUrl("");
    setPreview(null);
    onClose();
    onAdded?.(created.id);
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="링크로 상품 직접 등록"
    >
      <div className="flex w-full flex-col gap-4 rounded-t-[24px] bg-[#F5F6F2] px-5 pt-5 pb-7 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-[#15201B]">링크로 직접 등록</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EEF0EC] text-[#4A544F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold text-[#5B6660]">
            평소 구매하는 상품 링크를 붙여넣어 주세요
          </label>
          <div className="flex gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-[14px] border border-[#E3E6E0] bg-white px-3">
              <Link2 className="h-4 w-4 shrink-0 text-[#5B6660]" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://coupang.com/..."
                className="h-12 w-full bg-transparent text-[14px] text-[#15201B] outline-none placeholder:text-[#A9B1AB]"
              />
            </div>
            <button
              type="button"
              onClick={() => handleAnalyze(url)}
              className="h-12 shrink-0 cursor-pointer rounded-[14px] bg-[#15201B] px-4 text-[14px] font-bold text-white"
            >
              불러오기
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {SAMPLE_URLS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setUrl(s.url);
                  handleAnalyze(s.url);
                }}
                className="cursor-pointer rounded-full bg-[#E6F2EB] px-2.5 py-1 text-[11.5px] font-semibold text-[#145A3A]"
              >
                예시: {s.label}
              </button>
            ))}
          </div>
        </div>

        {preview && (
          <div className="flex flex-col gap-3 rounded-[18px] border border-[#1E7A50] bg-white p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1E7A50]">
              <Sparkles className="h-3.5 w-3.5" />
              상품 정보와 단가를 자동으로 읽었어요
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F2EB] text-[#1E7A50]">
                <ProductIcon type={preview.icon} size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold text-[#15201B]">
                  {preview.fullName}
                </p>
                <p className="text-[12.5px] text-[#5B6660]">
                  {preview.mallName} · {preview.unitTypeLabel} {formatWon(preview.unitPrice)}
                </p>
              </div>
              <span className="text-[16px] font-bold text-[#15201B]">
                {formatWon(preview.price)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-[#EEF0EC] pt-3">
              <span className="text-[14px] font-semibold text-[#15201B]">예상 구매 주기</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCycleDays((c) => Math.max(7, c - 3))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] bg-[#EEF0EC] text-[18px] font-semibold"
                >
                  −
                </button>
                <span className="min-w-[54px] text-center text-[15px] font-bold">
                  {cycleDays}일
                </span>
                <button
                  type="button"
                  onClick={() => setCycleDays((c) => Math.min(90, c + 3))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] bg-[#EEF0EC] text-[18px] font-semibold"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!preview}
          onClick={handleSubmit}
          className={`flex h-14 w-full items-center justify-center rounded-[16px] text-[16px] font-bold text-white transition-colors ${
            preview
              ? "cursor-pointer bg-[#1E7A50] hover:bg-[#17613F]"
              : "cursor-not-allowed bg-[#A9B1AB]"
          }`}
        >
          {preview ? "이 품목 등록하기" : "링크를 먼저 불러와 주세요"}
        </button>
      </div>
    </div>
  );
}
