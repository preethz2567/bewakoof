import { Check } from "lucide-react";
import type { ColorSwatch } from "../../types/catalog";

export interface ColorSwatchesProps {
  colors: ColorSwatch[];
  activeColor?: string;
  variant?: "dots" | "tiles";
  onSelect?: (colorName: string) => void;
  className?: string;
}

export function ColorSwatches({
  colors,
  activeColor,
  variant = "dots",
  onSelect,
  className = "",
}: ColorSwatchesProps) {
  if (!colors.length) return null;

  if (variant === "dots") {
    const visible = colors.slice(0, 2);
    const extra = colors.length - visible.length;

    return (
      <div
        className={[
          "inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 shadow-[0_2px_4px_rgba(0,0,0,0.12)]",
          className,
        ].join(" ")}
      >
        <div className="flex -space-x-1">
          {visible.map((c) => (
            <span
              key={c.colorName}
              title={c.colorName}
              className="h-3.5 w-3.5 rounded-full border border-[#e0e0e0]"
              style={{ backgroundColor: c.colorHex }}
            />
          ))}
        </div>
        {extra > 0 && (
          <span className="text-[11px] font-semibold text-[#212121]">+{extra}</span>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      {activeColor && (
        <p className="mb-2 text-sm text-[#212121]">
          <span className="font-bold">Colour:</span>{" "}
          <span className="font-medium text-[#757575]">{activeColor}</span>
        </p>
      )}
      <div className="flex flex-wrap gap-2.5">
        {colors.map((c) => {
          const isActive = c.colorName === activeColor;
          return (
            <button
              key={c.colorName}
              type="button"
              onClick={() => onSelect?.(c.colorName)}
              title={c.colorName}
              className={[
                "relative h-14 w-12 cursor-pointer overflow-hidden rounded-[0.5rem] border-2 transition-all",
                isActive ? "border-[#000000]" : "border-[#e0e0e0] hover:border-[#9e9e9e]",
              ].join(" ")}
            >
              <div
                className="h-full w-full"
                style={{ backgroundColor: c.colorHex }}
              />
              {isActive && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-black shadow">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
