import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowRightLeft,
  Check,
  Info,
  Layers,
  Lock,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchLookAlternatives,
  fetchLooksForProduct,
  rescoreLookApi,
  type GeneratedLookDto,
  type LookItemDto,
  type ScoreBreakdownDto,
} from "../../api/looks";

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
  onSwapClick,
}: {
  item: LookItemDto;
  featured?: boolean;
  onSwapClick?: (item: LookItemDto) => void;
}) {
  const isPinned = item.pinned;

  const content = (
    <>
      {/* Top Slot + Lock / Swap Badges */}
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
          {item.inCart && (
            <span className="inline-flex items-center gap-0.5 rounded bg-[#e8f5e9] px-1.5 py-0.5 text-[9px] font-bold text-[#00a152] uppercase">
              <Check className="h-2.5 w-2.5" />
              In Bag
            </span>
          )}
        </div>
      </div>

      {/* Product Image */}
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

      {/* Name & Price */}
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
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [customLooks, setCustomLooks] = useState<Record<string, GeneratedLookDto>>({});
  const [swapTarget, setSwapTarget] = useState<LookItemDto | null>(null);
  const [animatePulse, setAnimatePulse] = useState(false);

  useEffect(() => {
    setCustomLooks({});
    setSwapTarget(null);
    setActiveTabIdx(0);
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

  if (isError) {
    return null;
  }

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

  return (
    <section className="mt-14 border-t border-[#eeeeee] pt-10">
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
            Click any partner piece to swap it with ranked alternatives and see the
            score update live.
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

          {/* 4 Look Template Tabs */}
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
          {/* Left: Flat-Lay Board with Pinned Product in Centre */}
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
                {/* Left Partner Slot */}
                <div className="col-span-3 space-y-4">
                  {leftPartner && (
                    <FlatLayItemCard
                      item={leftPartner}
                      onSwapClick={setSwapTarget}
                    />
                  )}
                </div>

                {/* Centre Pinned Hero Product */}
                <div className="col-span-6">
                  {pinnedItem && <FlatLayItemCard item={pinnedItem} featured />}
                </div>

                {/* Right Partner Slots */}
                <div className="col-span-3 space-y-4">
                  {rightPartners.map((partner) => (
                    <FlatLayItemCard
                      key={partner.productId}
                      item={partner}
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
                    className="rounded-full border border-[#e9d5ff] bg-[#faf5ff] px-3 py-1 text-xs font-semibold text-[#6b21a8] transition-all duration-300"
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
                      className="inline-flex items-center gap-1 rounded-full border border-[#e0e0e0] bg-[#fafafa] py-0.5 pr-2 pl-1 text-[10px] font-semibold text-[#424242] transition-all duration-300"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10 transition-colors duration-300"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sticky Summary with Live Total */}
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

            {/* Itemized Breakdown */}
            <div className="mt-4 divide-y divide-[#f5f5f5]">
              {activeLook.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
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
                      className="block truncate font-semibold text-[#212121] hover:underline"
                    >
                      {item.title}
                    </Link>
                  </div>
                  <span className="shrink-0 font-bold text-[#212121]">
                    {fmt(item.sellingPrice)}
                  </span>
                </div>
              ))}
            </div>

            {/* Live Total */}
            <div
              className={[
                "mt-4 rounded-[0.75rem] border p-4 transition-all duration-300",
                animatePulse
                  ? "border-[#00c853] bg-[#e8f5e9]"
                  : "border-[#eeeeee] bg-[#fafafa]",
              ].join(" ")}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-[#757575] uppercase">
                  Complete Look Total ({activeLook.items.length} items)
                </span>
                <span className="text-xl font-extrabold text-[#212121] transition-transform duration-300">
                  {fmt(activeLook.totalPrice)}
                </span>
              </div>
              {totalSavings > 0 && (
                <p className="mt-1 text-right text-[11px] font-bold text-[#00a152]">
                  You save {fmt(totalSavings)} on MRP
                </p>
              )}
            </div>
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

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {altLoading && (
                <div className="space-y-3 animate-pulse">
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
