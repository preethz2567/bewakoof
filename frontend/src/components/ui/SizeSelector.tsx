import { ChevronRight } from "lucide-react";
import type { SizeOption } from "../../types/catalog";

export interface SizeSelectorProps {
  sizes: SizeOption[];
  selectedSize: string | null;
  onSelect: (sizeLabel: string) => void;
  onOpenSizeGuide?: () => void;
  className?: string;
}

export function SizeSelector({
  sizes,
  selectedSize,
  onSelect,
  onOpenSizeGuide,
  className = "",
}: SizeSelectorProps) {
  const activeOption = sizes.find((s) => s.label === selectedSize);

  return (
    <div className={className}>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-sm font-bold text-[#212121]">Select Size</span>
        {onOpenSizeGuide && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-semibold text-[#207bb4] hover:underline"
          >
            <span>Size guide</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {sizes.map((size) => {
          const outOfStock = size.stockQty <= 0;
          const isSelected = selectedSize === size.label;

          return (
            <button
              key={size.label}
              type="button"
              disabled={outOfStock}
              onClick={() => onSelect(size.label)}
              title={outOfStock ? "Out of stock" : `${size.stockQty} left`}
              className={[
                "min-w-[48px] rounded-[0.5rem] border px-3.5 py-2 text-sm font-semibold transition-all duration-150",
                outOfStock
                  ? "cursor-not-allowed border-[#eeeeee] bg-[#fafafa] text-[#bdbdbd] line-through"
                  : isSelected
                  ? "cursor-pointer border-[#fdd835] bg-[#fdd835] text-[#000000] shadow-[0_2px_4px_rgba(0,0,0,0.08)]"
                  : "cursor-pointer border-[#e0e0e0] bg-white text-[#212121] hover:border-[#212121]",
              ].join(" ")}
            >
              {size.label}
            </button>
          );
        })}
      </div>

      {activeOption?.measurements && (
        <p className="mt-2.5 text-xs text-[#757575]">
          Garment &quot;(In Inches)&quot;{" "}
          {activeOption.measurements.chest !== undefined && (
            <>
              Chest : <strong className="text-[#212121]">{activeOption.measurements.chest}</strong>
            </>
          )}
          {activeOption.measurements.length !== undefined && (
            <>
              {" "}| Front Length :{" "}
              <strong className="text-[#212121]">{activeOption.measurements.length}</strong>
            </>
          )}
          {activeOption.measurements.sleeve !== undefined && (
            <>
              {" "}| Sleeve Length :{" "}
              <strong className="text-[#212121]">{activeOption.measurements.sleeve}</strong>
            </>
          )}
        </p>
      )}
    </div>
  );
}
