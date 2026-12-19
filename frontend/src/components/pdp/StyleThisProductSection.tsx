import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRightLeft,
  Check,
  Info,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../../api/catalog";
import {
  addOutfitToCartApi,
  fetchLookAlternatives,
  fetchLooksForProduct,
  rescoreLookApi,
  type GeneratedLookDto,
  type LookItemDto,
  type ScoreBreakdownDto,
} from "../../api/looks";
import {
  CART_QUERY_KEY,
  useAddToCartMutation,
  useCartQuery,
} from "../../hooks/useCartWishlist";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function ScoreRing({
  score,
  breakdown,
}: {
  score: number;
  breakdown: ScoreBreakdownDto;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const rows = [
    { label: "Colour Harmony (35%)", value: breakdown.colourHarmony },
    { label: "Style Tag Overlap (30%)", value: breakdown.styleTagOverlap },
    { label: "Occasion & Fit (15%)", value: breakdown.occasionAndFit },
    { label: "Price Band Proximity (10%)", value: breakdown.priceBandProximity },
    { label: "Popularity Tiebreak (10%)", value: breakdown.tiebreaker },
  ];

  return (
    <div className="group relative inline-flex cursor-help items-center gap-3">
      <div className="relative h-16 w-16 shrink-0">
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#eeeeee"
            strokeWidth="6"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#00c853"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-extrabold leading-none text-[#212121] transition-all duration-300">
            {Math.round(clamped)}
          </span>
          <span className="text-[9px] font-bold text-[#757575]">/100</span>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-1 text-xs font-bold text-[#212121]">
          <span>Look Match Score</span>
          <Info className="h-3.5 w-3.5 text-[#757575]" />
        </div>
        <p className="text-[11px] text-[#757575]">Hover for score breakdown</p>
      </div>

      {/* Breakdown Tooltip */}
      <div className="pointer-events-none absolute top-full right-0 z-30 mt-2 w-64 rounded-[0.75rem] border border-[#e0e0e0] bg-[#212121] p-3.5 text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
        <p className="mb-2 text-[11px] font-bold tracking-wider text-[#fdd835] uppercase">
          Styling Score Breakdown
        </p>
        <div className="space-y-1.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between text-[11px]">
              <span className="text-[#d4d4d4]">{r.label}</span>
              <span className="font-bold text-white">{r.value.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FlatLayItemCard({
  item,
  featured = false,
  inCart,
  onSwapClick,
}: {
  item: LookItemDto;
  featured?: boolean;
  inCart: boolean;
  onSwapClick?: (item: LookItemDto) => void;
}) {
  const isPinned = item.pinned;

  const content = (
    <>
      <div className="flex items-center justify-between border-b border-[#f5f5f5] bg-[#fafafa] px-3 py-1.5">
        <span className="text-[10px] font-extrabold tracking-wider text-[#212121] uppercase">
          {item.slot}
        </span>
        <div className="flex items-center gap-1">
          {isPinned ? (
            <span className="inline-flex items-center gap-1 rounded bg-[#fdd835] px-1.5 py-0.5 text-[9px] font-extrabold text-black uppercase">
              <Lock className="h-2.5 w-2.5" />
              Locked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded border border-[#e0e0e0] bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#424242] uppercase transition-colors group-hover:border-[#212121] group-hover:bg-[#212121] group-hover:text-white">
              <ArrowRightLeft className="h-2.5 w-2.5" />
              Swap
            </span>
          )}
          {inCart && (
            <span className="inline-flex items-center gap-0.5 rounded bg-[#e8f5e9] px-1.5 py-0.5 text-[9px] font-bold text-[#00a152] uppercase">
              <Check className="h-2.5 w-2.5" />
              In your cart
            </span>
          )}
        </div>
      </div>

      <div
        className={[
          "relative w-full overflow-hidden bg-[#f5f5f5]",
          featured ? "aspect-[4/5]" : "aspect-[4/4]",
        ].join(" ")}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[#9e9e9e]">
            {item.slot}
          </div>
        )}
        <span
          title={item.colorName}
          className="absolute right-2 bottom-2 h-4 w-4 rounded-full border border-white shadow"
          style={{ backgroundColor: item.colorHex }}
        />
      </div>

      <div className="p-3 text-left">
        <p className="text-[10px] font-bold text-[#757575] uppercase">
          {item.brand}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-[#212121]">
          {item.title}
        </p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-extrabold text-[#212121]">
            {fmt(item.sellingPrice)}
          </span>
          {item.mrp > item.sellingPrice && (
            <span className="text-[11px] text-[#9e9e9e] line-through">
              {fmt(item.mrp)}
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (isPinned) {
    return (
      <div
        className={[
          "group relative flex flex-col overflow-hidden rounded-[0.75rem] bg-white",
          featured
            ? "border-2 border-[#fdd835] shadow-[0_8px_20px_rgba(253,216,53,0.18)]"
            : "border border-[#e0e0e0]",
        ].join(" ")}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSwapClick?.(item)}
      className="group relative flex w-full cursor-pointer flex-col overflow-hidden rounded-[0.75rem] border border-[#e0e0e0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#212121] hover:shadow-[0_10px_20px_rgba(0,0,0,0.08)]"
    >
      {content}
    </button>
  );
}

export function StyleThisProductSection({ productId }: { productId: number }) {
  const qc = useQueryClient();
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [customLooks, setCustomLooks] = useState<Record<string, GeneratedLookDto>>({});
  const [swapTarget, setSwapTarget] = useState<LookItemDto | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [animatePulse, setAnimatePulse] = useState(false);
  const [outfitToast, setOutfitToast] = useState<string | null>(null);
  const [showCompleteLook, setShowCompleteLook] = useState(false);

  const { data: cartData } = useCartQuery();
  const singleAddMut = useAddToCartMutation();

  useEffect(() => {
    setCustomLooks({});
    setSwapTarget(null);
    setActiveTabIdx(0);
    setSelectedVariants({});
    setShowCompleteLook(false);
  }, [productId]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["looks", productId],
    queryFn: () => fetchLooksForProduct(productId),
    staleTime: 60_000,
  });

  const looks = data?.looks ?? [];
  const baseLook: GeneratedLookDto | undefined = looks[activeTabIdx] ?? looks[0];
  const activeLook: GeneratedLookDto | undefined = baseLook
    ? customLooks[baseLook.templateName] ?? baseLook
    : undefined;
  const isCustomized = Boolean(baseLook && customLooks[baseLook.templateName]);

  const currentItemIds = activeLook?.items.map((i) => i.productId) ?? [];

  const { data: altData, isLoading: altLoading } = useQuery({
    queryKey: [
      "look-alternatives",
      productId,
      swapTarget?.slot,
      activeLook?.templateName,
      currentItemIds.join(","),
    ],
    queryFn: () =>
      fetchLookAlternatives({
        productId,
        slot: swapTarget!.slot,
        currentItems: currentItemIds,
        templateName: activeLook!.templateName,
      }),
    enabled: Boolean(swapTarget && activeLook),
  });

  const { data: extrasData } = useQuery({
    queryKey: ["complete-the-look-extras", productId],
    queryFn: () => fetchProducts({ category: "accessories", page: 0, pageSize: 8 }),
    enabled: showCompleteLook,
  });

  const rescoreMut = useMutation({
    mutationFn: (nextItemIds: number[]) =>
      rescoreLookApi({
        pinnedProductId: productId,
        items: nextItemIds,
        templateName: activeLook!.templateName,
      }),
    onSuccess: (rescored) => {
      if (!activeLook) return;
      setCustomLooks((prev) => ({
        ...prev,
        [activeLook.templateName]: {
          templateName: rescored.templateName,
          colourStrategy: activeLook.colourStrategy,
          items: rescored.items,
          totalPrice: rescored.totalPrice,
          overallScore: rescored.overallScore,
          scoreBreakdown: rescored.scoreBreakdown,
          palette: rescored.palette,
          reasons: rescored.reasons,
        },
      }));
      setSwapTarget(null);
      setAnimatePulse(true);
      setTimeout(() => setAnimatePulse(false), 600);
    },
  });

  const showToast = (msg: string) => {
    setOutfitToast(msg);
    setTimeout(() => setOutfitToast(null), 4000);
  };

  const addFullOutfitMut = useMutation({
    mutationFn: (items: { productId: number; variantId: number }[]) =>
      addOutfitToCartApi(items),
    onSuccess: async (res) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: CART_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: ["looks", productId] }),
      ]);
      const parts: string[] = [];
      parts.push(`${res.added.length} added`);
      if (res.skipped.length > 0) {
        parts.push(`${res.skipped.length} already in your cart`);
      }
      if (res.outOfStock.length > 0) {
        parts.push(`${res.outOfStock.length} out of stock`);
      }
      showToast(parts.join(", "));
      setShowCompleteLook(true);
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : "Could not add outfit");
    },
  });

  if (isError) {
    return null;
  }

  const getChosenVariantId = (item: LookItemDto): number | null => {
    if (selectedVariants[item.productId]) {
      return selectedVariants[item.productId];
    }
    if (item.defaultVariantId) {
      return item.defaultVariantId;
    }
    const firstInStock = item.availableSizes?.find((s) => s.stockQty > 0);
    return firstInStock?.variantId ?? item.availableSizes?.[0]?.variantId ?? null;
  };

  const isVariantInCart = (variantId: number | null, fallbackInCart: boolean) => {
    if (!variantId) return fallbackInCart;
    if (cartData?.items) {
      return cartData.items.some((ci) => ci.variantId === variantId);
    }
    return fallbackInCart;
  };

  const handleAddFullOutfit = () => {
    if (!activeLook) return;
    const payload = activeLook.items
      .map((item) => ({
        productId: item.productId,
        variantId: getChosenVariantId(item),
      }))
      .filter((x): x is { productId: number; variantId: number } => x.variantId !== null);

    if (payload.length === 0) return;
    addFullOutfitMut.mutate(payload);
  };

  const handleAddSingleItem = (item: LookItemDto) => {
    const variantId = getChosenVariantId(item);
    if (!variantId) return;
    singleAddMut.mutate(
      { variantId, quantity: 1 },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["looks", productId] });
          showToast(`1 added (${item.title}) — already in your cart items preserved`);
          setShowCompleteLook(true);
        },
        onError: (err) => {
          showToast(err instanceof Error ? err.message : "Could not add item");
        },
      }
    );
  };

  const handleSelectAlternative = (newProductId: number) => {
    if (!activeLook || !swapTarget) return;
    const nextIds = activeLook.items.map((item) =>
      item.slot === swapTarget.slot && !item.pinned ? newProductId : item.productId
    );
    rescoreMut.mutate(nextIds);
  };

  const handleResetLook = () => {
    if (!baseLook) return;
    setCustomLooks((prev) => {
      const next = { ...prev };
      delete next[baseLook.templateName];
      return next;
    });
    setAnimatePulse(true);
    setTimeout(() => setAnimatePulse(false), 500);
  };

  const pinnedItem = activeLook?.items.find((i) => i.pinned);
  const partnerItems = activeLook?.items.filter((i) => !i.pinned) ?? [];
  const leftPartner = partnerItems[0];
  const rightPartners = partnerItems.slice(1);

  const totalMrp =
    activeLook?.items.reduce(
      (sum, item) => sum + (item.mrp > item.sellingPrice ? item.mrp : item.sellingPrice),
      0
    ) ?? 0;
  const totalSavings = Math.max(0, totalMrp - (activeLook?.totalPrice ?? 0));

  const cartProductIds = new Set((cartData?.items ?? []).map((i) => i.productId));
  const lookProductIds = new Set(currentItemIds);
  const suggestedExtras = (extrasData?.items ?? [])
    .filter((p) => !lookProductIds.has(p.id) && !cartProductIds.has(p.id))
    .slice(0, 3);

  return (
    <section className="mt-14 border-t border-[#eeeeee] pt-10">
      {outfitToast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2.5 rounded-[0.75rem] border border-[#00c853] bg-[#212121] px-5 py-3.5 text-xs font-bold text-white shadow-2xl">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00c853] text-black">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span>{outfitToast}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="flex items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fff9c4] px-3 py-1 text-[11px] font-bold tracking-wider text-[#212121] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#ff6f00]" />
            <span>Style this product</span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#212121]">
            One Product, Multiple Looks
          </h2>
          <p className="mt-1 text-xs text-[#757575]">
            Pick your sizes, swap partner pieces, or add the full outfit to your
            bag in one click.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isCustomized && (
            <button
              type="button"
              onClick={handleResetLook}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[0.5rem] border border-[#e0e0e0] bg-white px-3.5 py-2 text-xs font-bold text-[#212121] transition hover:border-[#212121]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Look
            </button>
          )}

          <div className="inline-flex rounded-[0.5rem] border border-[#e0e0e0] bg-[#fafafa] p-1">
            {(looks.length > 0
              ? looks.map((l) => l.templateName)
              : ["Streetwear", "Casual", "Minimal", "Trendy"]
            ).map((name, idx) => {
              const active = idx === activeTabIdx;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setActiveTabIdx(idx);
                    setSwapTarget(null);
                  }}
                  className={[
                    "cursor-pointer rounded-[0.375rem] px-5 py-2 text-xs font-bold tracking-wide transition-all",
                    active
                      ? "bg-[#fdd835] text-black shadow-xs"
                      : "text-[#616161] hover:text-[#212121]",
                  ].join(" ")}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Skeleton Loading State */}
      {isLoading && (
        <div className="mt-6 grid animate-pulse grid-cols-12 gap-8">
          <div className="col-span-8 grid grid-cols-3 gap-5 rounded-[1rem] border border-[#eeeeee] bg-[#fafafa] p-6">
            <div className="aspect-[4/5] rounded-[0.75rem] bg-[#eeeeee]" />
            <div className="aspect-[4/5] rounded-[0.75rem] bg-[#eeeeee]" />
            <div className="aspect-[4/5] rounded-[0.75rem] bg-[#eeeeee]" />
          </div>
          <div className="col-span-4 h-80 rounded-[1rem] bg-[#eeeeee]" />
        </div>
      )}

      {/* Flat-Lay Board + Sticky Summary */}
      {!isLoading && activeLook && (
        <div className="mt-6 grid grid-cols-12 items-start gap-8">
          {/* Left: Flat-Lay Board */}
          <div className="col-span-8 space-y-5">
            <div
              className="rounded-[1rem] border border-[#e0e0e0] p-6"
              style={{
                backgroundColor: "#fafafa",
                backgroundImage: "radial-gradient(#d4d4d4 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#212121] uppercase">
                  <Layers className="h-4 w-4 text-[#ff6f00]" />
                  {activeLook.templateName} Flat-Lay Board
                  {isCustomized && (
                    <span className="ml-1 rounded bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#00a152]">
                      CUSTOMIZED
                    </span>
                  )}
                </span>
                <span className="rounded-full border border-[#e0e0e0] bg-white px-3 py-1 text-[11px] font-semibold text-[#757575]">
                  Click partner items to swap
                </span>
              </div>

              <div className="grid grid-cols-12 items-center gap-5">
                <div className="col-span-3 space-y-4">
                  {leftPartner && (
                    <FlatLayItemCard
                      item={leftPartner}
                      inCart={isVariantInCart(
                        getChosenVariantId(leftPartner),
                        leftPartner.inCart
                      )}
                      onSwapClick={setSwapTarget}
                    />
                  )}
                </div>

                <div className="col-span-6">
                  {pinnedItem && (
                    <FlatLayItemCard
                      item={pinnedItem}
                      featured
                      inCart={isVariantInCart(
                        getChosenVariantId(pinnedItem),
                        pinnedItem.inCart
                      )}
                    />
                  )}
                </div>

                <div className="col-span-3 space-y-4">
                  {rightPartners.map((partner) => (
                    <FlatLayItemCard
                      key={partner.productId}
                      item={partner}
                      inCart={isVariantInCart(
                        getChosenVariantId(partner),
                        partner.inCart
                      )}
                      onSwapClick={setSwapTarget}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Reason Chips & Palette Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[0.75rem] border border-[#eeeeee] bg-white px-5 py-4 transition-all duration-300">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[11px] font-bold tracking-wider text-[#757575] uppercase">
                  Why it works:
                </span>
                {activeLook.reasons.map((reason) => (
                  <span
                    key={reason}
                    className="rounded-full border border-[#e9d5ff] bg-[#faf5ff] px-3 py-1 text-xs font-semibold text-[#6b21a8]"
                  >
                    {reason}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-bold tracking-wider text-[#757575] uppercase">
                  Palette:
                </span>
                <div className="flex items-center gap-1.5">
                  {activeLook.palette.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e0e0e0] bg-[#fafafa] py-0.5 pr-2 pl-1 text-[10px] font-semibold text-[#424242]"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Complete the Look Row (shown after adding) */}
            {showCompleteLook && suggestedExtras.length > 0 && (
              <div className="rounded-[1rem] border border-[#fdd835] bg-[#fffef5] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold tracking-wide text-[#212121] uppercase">
                      Complete the Look
                    </h3>
                    <p className="text-[11px] text-[#757575]">
                      Suggested extras to finish this outfit
                    </p>
                  </div>
                  <Link
                    to="/cart"
                    className="text-xs font-bold text-[#207bb4] hover:underline"
                  >
                    Go to Bag →
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {suggestedExtras.map((extra) => (
                    <div
                      key={extra.id}
                      className="flex items-center gap-3 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-2.5"
                    >
                      <Link
                        to={`/products/${extra.id}`}
                        className="h-16 w-14 shrink-0 overflow-hidden rounded bg-[#f5f5f5]"
                      >
                        {extra.primaryImageUrl && (
                          <img
                            src={extra.primaryImageUrl}
                            alt={extra.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/products/${extra.id}`}
                          className="line-clamp-2 text-[11px] font-bold text-[#212121] hover:underline"
                        >
                          {extra.title}
                        </Link>
                        <p className="mt-0.5 text-xs font-extrabold text-[#212121]">
                          {fmt(extra.sellingPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Sticky Summary with Size Selectors, Per-Item Add & Add Full Outfit */}
          <aside className="sticky top-24 col-span-4 rounded-[1rem] border border-[#e0e0e0] bg-white p-5 shadow-[0_6px_16px_rgba(0,0,0,0.06)]">
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-4">
              <div>
                <span className="inline-block rounded bg-[#212121] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#fdd835] uppercase">
                  {activeLook.templateName} Look
                </span>
                <p className="mt-1 text-[11px] font-medium text-[#757575]">
                  Strategy: {activeLook.colourStrategy.replaceAll("_", " ")}
                </p>
              </div>
              <ScoreRing
                score={activeLook.overallScore}
                breakdown={activeLook.scoreBreakdown}
              />
            </div>

            {/* Itemized Breakdown with Size Selector & Per-Item Add */}
            <div className="mt-3 divide-y divide-[#f5f5f5]">
              {activeLook.items.map((item) => {
                const chosenVariantId = getChosenVariantId(item);
                const itemInCart = isVariantInCart(chosenVariantId, item.inCart);
                const sizes = item.availableSizes ?? [];

                return (
                  <div key={item.productId} className="py-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#757575] uppercase">
                            {item.slot}
                          </span>
                          {item.pinned ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[#fff9c4] px-1.5 py-0.5 text-[9px] font-bold text-[#212121]">
                              <Lock className="h-2.5 w-2.5" />
                              LOCKED
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSwapTarget(item)}
                              className="cursor-pointer text-[10px] font-bold text-[#207bb4] hover:underline"
                            >
                              Swap
                            </button>
                          )}
                        </div>
                        <Link
                          to={`/products/${item.productId}`}
                          className="mt-0.5 block truncate font-semibold text-[#212121] hover:underline"
                        >
                          {item.title}
                        </Link>
                      </div>
                      <span className="shrink-0 font-bold text-[#212121]">
                        {fmt(item.sellingPrice)}
                      </span>
                    </div>

                    {/* Size Selector + Per-item Add / In your cart */}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      {sizes.length > 0 ? (
                        <select
                          aria-label={`Select size for ${item.title}`}
                          value={chosenVariantId ?? ""}
                          onChange={(e) =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [item.productId]: Number(e.target.value),
                            }))
                          }
                          className="h-7 cursor-pointer rounded border border-[#e0e0e0] bg-[#fafafa] px-2 text-[11px] font-semibold text-[#212121] focus:border-[#212121] focus:outline-none"
                        >
                          {sizes.map((sz) => (
                            <option
                              key={sz.variantId}
                              value={sz.variantId}
                              disabled={sz.stockQty <= 0}
                            >
                              Size: {sz.sizeLabel}
                              {sz.stockQty <= 0 ? " (Out)" : ""}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[11px] text-[#757575]">
                          Size: {item.sizeLabel ?? "One Size"}
                        </span>
                      )}

                      {itemInCart ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#e8f5e9] px-2 py-1 text-[10px] font-bold text-[#00a152]">
                          <Check className="h-3 w-3" />
                          In your cart
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={singleAddMut.isPending || !chosenVariantId}
                          onClick={() => handleAddSingleItem(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#212121] bg-white px-2.5 py-1 text-[10px] font-bold text-[#212121] transition hover:bg-[#212121] hover:text-white disabled:opacity-50"
                        >
                          <Plus className="h-3 w-3" />
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Total */}
            <div
              className={[
                "mt-3 rounded-[0.75rem] border p-4 transition-all duration-300",
                animatePulse
                  ? "border-[#00c853] bg-[#e8f5e9]"
                  : "border-[#eeeeee] bg-[#fafafa]",
              ].join(" ")}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-[#757575] uppercase">
                  Complete Look Total ({activeLook.items.length} items)
                </span>
                <span className="text-xl font-extrabold text-[#212121]">
                  {fmt(activeLook.totalPrice)}
                </span>
              </div>
              {totalSavings > 0 && (
                <p className="mt-1 text-right text-[11px] font-bold text-[#00a152]">
                  You save {fmt(totalSavings)} on MRP
                </p>
              )}
            </div>

            {/* Add Full Outfit Button */}
            <button
              type="button"
              disabled={addFullOutfitMut.isPending}
              onClick={handleAddFullOutfit}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[0.5rem] bg-[#fdd835] py-3 text-xs font-extrabold tracking-wider text-black uppercase shadow-xs transition hover:bg-[#fbc02d] disabled:opacity-60"
            >
              <ShoppingBag className="h-4 w-4" />
              {addFullOutfitMut.isPending ? "Adding Outfit..." : "Add full outfit"}
            </button>
          </aside>
        </div>
      )}

      {/* Side Panel Drawer for Slot Alternatives */}
      {swapTarget && activeLook && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#eeeeee] px-6 py-4">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-[#757575] uppercase">
                  Swap {swapTarget.slot} • {activeLook.templateName}
                </span>
                <h3 className="text-base font-extrabold text-[#212121]">
                  Choose an Alternative
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close swap panel"
                onClick={() => setSwapTarget(null)}
                className="cursor-pointer rounded-full p-1.5 text-[#757575] hover:bg-[#f5f5f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#eeeeee] bg-[#fafafa] px-6 py-3 text-xs text-[#616161]">
              Current:{" "}
              <strong className="text-[#212121]">{swapTarget.title}</strong> (
              {fmt(swapTarget.sellingPrice)})
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {altLoading && (
                <div className="animate-pulse space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-24 rounded-[0.75rem] bg-[#eeeeee]" />
                  ))}
                </div>
              )}

              {!altLoading && altData?.alternatives.length === 0 && (
                <p className="py-10 text-center text-xs text-[#757575]">
                  No other alternatives available for this slot.
                </p>
              )}

              {!altLoading &&
                altData?.alternatives.map((alt) => {
                  const isBetter = alt.scoreDelta > 0;
                  const deltaLabel = `${isBetter ? "+" : ""}${alt.scoreDelta.toFixed(1)}`;
                  return (
                    <button
                      key={alt.item.productId}
                      type="button"
                      disabled={rescoreMut.isPending}
                      onClick={() => handleSelectAlternative(alt.item.productId)}
                      className="flex w-full cursor-pointer items-center gap-3.5 rounded-[0.75rem] border border-[#e0e0e0] bg-white p-3 text-left transition hover:border-[#212121] hover:shadow-sm disabled:opacity-60"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-[0.5rem] bg-[#f5f5f5]">
                        {alt.item.imageUrl && (
                          <img
                            src={alt.item.imageUrl}
                            alt={alt.item.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold text-[#757575] uppercase">
                          {alt.item.brand}
                        </p>
                        <p className="line-clamp-2 text-xs font-bold text-[#212121]">
                          {alt.item.title}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-xs font-extrabold text-[#212121]">
                            {fmt(alt.item.sellingPrice)}
                          </span>
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: alt.item.colorHex }}
                          />
                          <span className="text-[10px] text-[#757575]">
                            {alt.item.colorName}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={[
                            "inline-block rounded-full px-2.5 py-1 text-xs font-extrabold",
                            isBetter
                              ? "bg-[#e8f5e9] text-[#00a152]"
                              : "bg-[#f5f5f5] text-[#757575]",
                          ].join(" ")}
                        >
                          {deltaLabel}
                        </span>
                        <p className="mt-1 text-[10px] font-semibold text-[#757575]">
                          Score: {alt.newOverallScore.toFixed(1)}
                        </p>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
