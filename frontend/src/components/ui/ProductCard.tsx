import { Heart, Tag } from "lucide-react";
import { useState } from "react";
import type { ProductCardData } from "../../types/catalog";
import { Badge } from "./Badge";
import { ColorSwatches } from "./ColorSwatches";
import { PriceTag } from "./PriceTag";
import { RatingStars } from "./RatingStars";

export interface ProductCardProps {
  product: ProductCardData;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: number) => void;
  onClick?: (product: ProductCardData) => void;
  className?: string;
}

export function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist,
  onClick,
  className = "",
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const fallbackBg = product.colors[0]?.colorHex ?? "#e5e7eb";

  return (
    <article
      className={[
        "group flex flex-col overflow-hidden rounded-[0.5rem] border border-transparent bg-white transition-all duration-200 hover:border-[#eeeeee] hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)]",
        className,
      ].join(" ")}
    >
      {/* 4:5 Image Container */}
      <div
        onClick={() => onClick?.(product)}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[0.5rem] bg-[#f5f5f5]"
      >
        {product.primaryImageUrl && !imgFailed ? (
          <img
            src={product.primaryImageUrl}
            alt={product.title}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fafafa] to-[#eeeeee] p-6 text-center">
            <div
              className="mb-3 h-20 w-16 rounded-lg border border-[#e0e0e0] shadow-sm"
              style={{ backgroundColor: fallbackBg }}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-[#757575]">
              {product.brand}
            </span>
            <span className="mt-1 line-clamp-2 text-[11px] text-[#9e9e9e]">
              {product.title}
            </span>
          </div>
        )}

        {/* Top-left fit badge */}
        {product.fit && (
          <div className="absolute top-2.5 left-2.5">
            <Badge variant="fit">{product.fit}</Badge>
          </div>
        )}

        {/* Bottom-left rating pill */}
        <div className="absolute bottom-2.5 left-2.5">
          <RatingStars rating={product.ratingAvg} variant="pill" />
        </div>

        {/* Bottom-right color swatch dots */}
        {product.colors.length > 0 && (
          <div className="absolute right-2.5 bottom-2.5">
            <ColorSwatches colors={product.colors} variant="dots" />
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-1.5 pt-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold text-[#212121]">
            {product.brand}
          </span>
          <button
            type="button"
            aria-label="Add to wishlist"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist?.(product.id);
            }}
            className="cursor-pointer rounded-full p-1 text-[#757575] transition-all duration-150 hover:scale-110 hover:bg-[#f5f5f5] hover:text-[#ff1744]"
          >
            <Heart
              className="h-4 w-4"
              fill={isWishlisted ? "#ff1744" : "none"}
              stroke={isWishlisted ? "#ff1744" : "currentColor"}
            />
          </button>
        </div>

        <h3
          onClick={() => onClick?.(product)}
          className="mt-0.5 cursor-pointer truncate text-xs font-normal text-[#757575] hover:text-[#212121]"
          title={product.title}
        >
          {product.title}
        </h3>

        <PriceTag
          sellingPrice={product.sellingPrice}
          mrp={product.mrp}
          discountPercent={product.discountPercent}
          size="sm"
          className="mt-1.5"
        />

        {(product.isBestseller || product.offerTag) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {product.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
            {product.offerTag && (
              <Badge variant="offer" icon={<Tag className="h-3 w-3" />}>
                {product.offerTag}
              </Badge>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
