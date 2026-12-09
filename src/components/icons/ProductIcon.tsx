import React from "react";
import type { ProductIconKey } from "@/domain/types";

interface ProductIconProps {
  type: ProductIconKey;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function ProductIcon({
  type,
  size = 24,
  strokeWidth = 1.9,
  className,
}: ProductIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (type) {
    case "tp":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5" />
          <circle cx="8" cy="8" r="1.5" />
          <path d="M8 13h12V3H8" />
        </svg>
      );
    case "det":
      return (
        <svg {...common}>
          <path d="M9 2h6v4H9z" />
          <path d="M8 6h8l1 3v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9z" />
          <path d="M7 13h10" />
        </svg>
      );
    case "wipe":
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="12" rx="3" />
          <path d="M9 7c0-2.5 6-2.5 6 0" />
        </svg>
      );
    case "water":
      return (
        <svg {...common}>
          <path d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3z" />
          <path d="M8 13h8" />
        </svg>
      );
    case "diaper":
      return (
        <svg {...common}>
          <path d="M3 7h18v3a9 9 0 0 1-18 0z" />
          <path d="M8 7v3" />
          <path d="M16 7v3" />
        </svg>
      );
    case "dish":
      return (
        <svg {...common}>
          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M9 9h6M9 13h6M9 17h4" />
        </svg>
      );
  }
}

export function RefillyBrandIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </svg>
  );
}
