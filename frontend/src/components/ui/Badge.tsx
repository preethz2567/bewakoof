import type { ReactNode } from "react";

export type BadgeVariant = "fit" | "bestseller" | "offer" | "discount" | "promo" | "fabric";

export interface BadgeProps {
  variant?: BadgeVariant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  fit: "bg-white/95 text-[#212121] border border-[#e0e0e0] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[0.25rem] shadow-[0_2px_4px_rgba(0,0,0,0.08)]",
  bestseller:
    "bg-[#fff8e1] text-[#e65100] border border-[#ffe082] text-[11px] font-semibold px-2 py-0.5 rounded-[0.25rem]",
  offer:
    "bg-[#e8f5e9] text-[#00a152] text-[11px] font-semibold px-2 py-0.5 rounded-[0.25rem]",
  discount:
    "text-[#00c853] font-bold text-xs uppercase",
  promo:
    "bg-[#f3e8ff] text-[#6b21a8] border border-[#e9d5ff] text-xs font-semibold px-3 py-1 rounded-full",
  fabric:
    "bg-[#fafafa] text-[#424242] border border-[#e0e0e0] text-xs font-medium px-2.5 py-1 rounded-[0.375rem]",
};

export function Badge({ variant = "fit", icon, children, className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 leading-tight whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}
