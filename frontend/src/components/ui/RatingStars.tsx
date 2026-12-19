import { Star } from "lucide-react";

export type RatingStarsVariant = "pill" | "pdp" | "inline";

export interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  variant?: RatingStarsVariant;
  className?: string;
}

export function RatingStars({
  rating,
  reviewCount,
  variant = "pill",
  className = "",
}: RatingStarsProps) {
  if (variant === "inline") {
    const rounded = Math.round(rating);
    return (
      <div className={["inline-flex items-center gap-1", className].join(" ")}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className="h-4 w-4"
            fill={star <= rounded ? "#ffc400" : "none"}
            stroke={star <= rounded ? "#ffc400" : "#bdbdbd"}
          />
        ))}
        <span className="ml-1 text-xs font-semibold text-[#212121]">
          {rating.toFixed(1)}
        </span>
        {reviewCount !== undefined && (
          <span className="text-xs text-[#757575]">({reviewCount})</span>
        )}
      </div>
    );
  }

  if (variant === "pdp") {
    return (
      <div
        className={[
          "inline-flex items-center gap-1.5 rounded-full border border-[#e0e0e0] bg-white px-3 py-1 text-xs font-semibold text-[#212121] shadow-[0_2px_4px_rgba(0,0,0,0.06)]",
          className,
        ].join(" ")}
      >
        <Star className="h-3.5 w-3.5" fill="#ffc400" stroke="#ffc400" />
        <span>{rating.toFixed(1)}</span>
        {reviewCount !== undefined && (
          <>
            <span className="text-[#bdbdbd]">|</span>
            <span className="text-[#757575]">{reviewCount}</span>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={[
        "inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-bold text-[#212121] shadow-[0_2px_4px_rgba(0,0,0,0.12)]",
        className,
      ].join(" ")}
    >
      <Star className="h-3 w-3" fill="#ffc400" stroke="#ffc400" />
      <span>{rating.toFixed(1)}</span>
    </div>
  );
}
