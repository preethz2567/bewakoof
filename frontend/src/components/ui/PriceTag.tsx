export type PriceTagSize = "sm" | "md" | "lg";

export interface PriceTagProps {
  sellingPrice: number;
  mrp: number;
  discountPercent?: number;
  size?: PriceTagSize;
  showTaxNote?: boolean;
  className?: string;
}

const formatInr = (amount: number) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

export function PriceTag({
  sellingPrice,
  mrp,
  discountPercent,
  size = "sm",
  showTaxNote = false,
  className = "",
}: PriceTagProps) {
  const computedDiscount =
    discountPercent ??
    (mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0);

  const sellingCls =
    size === "lg"
      ? "text-2xl font-bold text-[#212121]"
      : size === "md"
      ? "text-lg font-bold text-[#212121]"
      : "text-base font-bold text-[#212121]";

  const mrpCls =
    size === "lg"
      ? "text-base text-[#9e9e9e] line-through"
      : "text-xs text-[#9e9e9e] line-through";

  const discCls =
    size === "lg"
      ? "text-base font-bold text-[#00c853]"
      : "text-xs font-bold text-[#00c853]";

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={sellingCls}>{formatInr(sellingPrice)}</span>
        {mrp > sellingPrice && <span className={mrpCls}>{formatInr(mrp)}</span>}
        {computedDiscount > 0 && <span className={discCls}>{computedDiscount}% OFF</span>}
      </div>
      {showTaxNote && (
        <p className="mt-0.5 text-xs text-[#757575]">Inclusive of all taxes</p>
      )}
    </div>
  );
}
