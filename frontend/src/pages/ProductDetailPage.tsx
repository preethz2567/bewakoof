import { useQuery } from "@tanstack/react-query";
import {
  Banknote,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  MapPin,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchProductById } from "../api/catalog";
import { StyleThisProductSection } from "../components/pdp/StyleThisProductSection";
import { useCartDrawer } from "../context/CartDrawerContext";
import {
  useAddToCartMutation,
  useCartQuery,
  useToggleWishlistMutation,
  useWishlistQuery,
} from "../hooks/useCartWishlist";
import {
  Badge,
  Button,
  ColorSwatches,
  Footer,
  Navbar,
  PriceTag,
  RatingStars,
  SizeSelector,
} from "../components/ui";
import type { ColorSwatch, SizeOption } from "../types/catalog";

const GARMENT_MEASUREMENTS: Record<string, { chest: number; length: number; sleeve: number }> = {
  S: { chest: 42, length: 29, sleeve: 9.75 },
  M: { chest: 44, length: 29.75, sleeve: 10 },
  L: { chest: 46, length: 30.5, sleeve: 10.25 },
  XL: { chest: 48, length: 31.25, sleeve: 10.5 },
  "2XL": { chest: 50, length: 32, sleeve: 10.75 },
};

export function ProductDetailPage() {
  const { id = "1" } = useParams();
  const navigate = useNavigate();

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProductById(id),
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const { openDrawer } = useCartDrawer();
  const { data: cartData } = useCartQuery();
  const { data: wishlistData } = useWishlistQuery();
  const addToCartMut = useAddToCartMutation();
  const toggleWishlistMut = useToggleWishlistMutation();
  const wishlisted = (wishlistData?.items ?? []).some((p) => p.id === product?.id);
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<"in" | "cm">("in");
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  const colors: ColorSwatch[] = useMemo(() => {
    if (!product) return [];
    const seen = new Map<string, string>();
    for (const v of product.variants) {
      if (!seen.has(v.colorName)) seen.set(v.colorName, v.colorHex);
    }
    return Array.from(seen.entries()).map(([colorName, colorHex]) => ({
      colorName,
      colorHex,
    }));
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const defVariant =
      product.variants.find((v) => v.isDefault) ?? product.variants[0];
    if (defVariant) {
      setSelectedColor(defVariant.colorName);
      setSelectedSize(defVariant.stockQty > 0 ? defVariant.sizeLabel : null);
    }
    setActiveImageIdx(0);
    setImgErrors({});
  }, [product]);

  const sizeOptions: SizeOption[] = useMemo(() => {
    if (!product) return [];
    return product.variants
      .filter((v) => !selectedColor || v.colorName === selectedColor)
      .map((v) => ({
        label: v.sizeLabel,
        stockQty: v.stockQty,
        measurements: GARMENT_MEASUREMENTS[v.sizeLabel],
      }));
  }, [product, selectedColor]);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.colorName === selectedColor && v.sizeLabel === selectedSize
      ) ?? null
    );
  }, [product, selectedColor, selectedSize]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const isVariantInCart = Boolean(
    activeVariant &&
      cartData?.items.some((i) => i.variantId === activeVariant.id)
  );

  const handleAddToBag = () => {
    if (!selectedSize || !activeVariant) {
      showToast("Please select a size first.");
      return;
    }
    addToCartMut.mutate(
      { variantId: activeVariant.id, quantity: 1 },
      {
        onSuccess: () => {
          showToast(`Added ${selectedColor} (${selectedSize}) to bag!`);
          openDrawer();
        },
        onError: (err) => {
          showToast(err instanceof Error ? err.message : "Could not add to bag");
        },
      }
    );
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeMsg("Enter a valid 6-digit Indian pincode.");
      return;
    }
    setPincodeMsg(`Delivery available to ${pincode.trim()} — Estimated in 2-4 days (COD available).`);
  };

  const activeColorHex =
    colors.find((c) => c.colorName === selectedColor)?.colorHex ?? "#e5e7eb";

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        onSearchSubmit={(term) => navigate(`/search?q=${encodeURIComponent(term)}`)}
      />

      {toast && (
        <div className="fixed top-20 right-6 z-50 rounded-[0.5rem] bg-[#212121] px-4 py-3 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="container-bwk py-6">
        {isLoading && (
          <div className="grid animate-pulse grid-cols-12 gap-10 py-6">
            <div className="col-span-7 aspect-[4/5] rounded-[1rem] bg-[#eeeeee]" />
            <div className="col-span-5 space-y-4">
              <div className="h-5 w-32 rounded bg-[#eeeeee]" />
              <div className="h-6 w-3/4 rounded bg-[#eeeeee]" />
              <div className="h-8 w-44 rounded bg-[#eeeeee]" />
              <div className="h-12 w-full rounded bg-[#eeeeee]" />
            </div>
          </div>
        )}

        {isError && (
          <div className="rounded-[0.75rem] border border-[#ffcdd2] bg-[#ffebee] p-8 text-center">
            <p className="text-base font-bold text-[#c62828]">
              {error instanceof Error ? error.message : "Product not found"}
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate("/products")}
              className="mt-4"
            >
              Browse Products
            </Button>
          </div>
        )}

        {product && (
          <>
            {/* Breadcrumb */}
            <nav className="mb-5 flex items-center gap-2 text-xs text-[#757575]">
              <Link to="/" className="hover:text-[#212121]">
                Home
              </Link>
              <span>&gt;</span>
              <Link
                to={`/products?category=${product.category.slug}`}
                className="hover:text-[#212121]"
              >
                {product.category.name}
              </Link>
              <span>&gt;</span>
              <span className="truncate font-medium text-[#212121]">{product.title}</span>
            </nav>

            {/* 2-Column PDP Layout */}
            <div className="grid grid-cols-12 gap-10">
              {/* Left: Vertical Thumbnail Rail + Main Gallery */}
              <div className="col-span-7 flex gap-4">
                <div className="flex w-20 shrink-0 flex-col gap-3">
                  {product.images.map((img, idx) => {
                    const active = idx === activeImageIdx;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={[
                          "aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[0.5rem] border-2 bg-[#f5f5f5] transition-all",
                          active ? "border-[#000000]" : "border-[#e0e0e0] hover:border-[#9e9e9e]",
                        ].join(" ")}
                      >
                        {!imgErrors[idx] ? (
                          <img
                            src={img.url}
                            alt={img.alt}
                            onError={() => setImgErrors((m) => ({ ...m, [idx]: true }))}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-1 text-center">
                            <span
                              className="h-6 w-5 rounded border border-[#e0e0e0]"
                              style={{ backgroundColor: activeColorHex }}
                            />
                            <span className="mt-1 text-[9px] font-bold text-[#757575]">
                              View {idx + 1}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[0.75rem] bg-[#f5f5f5] shadow-xs">
                  {product.images[activeImageIdx] && !imgErrors[activeImageIdx] ? (
                    <img
                      src={product.images[activeImageIdx].url}
                      alt={product.images[activeImageIdx].alt}
                      onError={() =>
                        setImgErrors((m) => ({ ...m, [activeImageIdx]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fafafa] to-[#eeeeee] p-10 text-center">
                      <div
                        className="mb-4 h-44 w-36 rounded-2xl border border-[#d4d4d4] shadow-md transition-colors"
                        style={{ backgroundColor: activeColorHex }}
                      />
                      <span className="text-sm font-bold text-[#212121]">
                        {product.brand} — {selectedColor}
                      </span>
                      <span className="mt-1 text-xs text-[#757575]">
                        {product.images[activeImageIdx]?.alt || `Slide ${activeImageIdx + 1}`}
                      </span>
                    </div>
                  )}

                  {product.fit && (
                    <div className="absolute top-4 left-4">
                      <Badge variant="fit">{product.fit}</Badge>
                    </div>
                  )}

                  {product.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() =>
                          setActiveImageIdx(
                            (i) => (i - 1 + product.images.length) % product.images.length
                          )
                        }
                        className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#212121] shadow hover:bg-white"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() =>
                          setActiveImageIdx((i) => (i + 1) % product.images.length)
                        }
                        className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#212121] shadow hover:bg-white"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Product Details & Purchase Controls */}
              <div className="col-span-5 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-[#212121]">{product.brand}</h2>
                  <h1 className="mt-1 text-base font-normal text-[#757575]">
                    {product.title}
                  </h1>
                </div>

                {/* Price + Rating Row */}
                <div className="flex items-start justify-between gap-4">
                  <PriceTag
                    sellingPrice={activeVariant?.effectivePrice ?? product.sellingPrice}
                    mrp={product.mrp}
                    discountPercent={product.discountPercent}
                    size="lg"
                    showTaxNote
                  />
                  <RatingStars
                    rating={product.ratingAvg}
                    reviewCount={product.ratingCount}
                    variant="pdp"
                  />
                </div>

                {/* Best Price Promo & Fabric Tag */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="promo" icon={<Sparkles className="h-3.5 w-3.5" />}>
                    Get it for as low as ₹{Math.max(299, Math.round(product.sellingPrice - 100))}
                  </Badge>
                  {product.fabricTag && <Badge variant="fabric">{product.fabricTag}</Badge>}
                </div>

                {/* Color Swatches */}
                <ColorSwatches
                  colors={colors}
                  activeColor={selectedColor}
                  variant="tiles"
                  onSelect={(c) => {
                    setSelectedColor(c);
                    const firstInStock = product.variants.find(
                      (v) => v.colorName === c && v.stockQty > 0
                    );
                    setSelectedSize(firstInStock?.sizeLabel ?? null);
                  }}
                />

                {/* Size Selector + Live Stock */}
                <div>
                  <SizeSelector
                    sizes={sizeOptions}
                    selectedSize={selectedSize}
                    onSelect={setSelectedSize}
                    onOpenSizeGuide={() => setSizeGuideOpen(true)}
                  />
                  {activeVariant && (
                    <p className="mt-2 text-xs font-medium text-[#00a152]">
                      {activeVariant.stockQty <= 5
                        ? `Hurry! Only ${activeVariant.stockQty} left in ${activeVariant.sizeLabel}`
                        : `In stock (${activeVariant.stockQty} available) · SKU: ${activeVariant.sku}`}
                    </p>
                  )}
                </div>

                {/* Add to Bag + Wishlist Row */}
                <div className="pt-1">
                  {isVariantInCart && (
                    <div className="mb-2 flex items-center justify-between rounded-t-[0.5rem] bg-[#6b21a8] px-3.5 py-1.5 text-[11px] font-bold text-white">
                      <span>Get extra ₹200 OFF on orders above ₹1,499</span>
                      <span className="tracking-wider uppercase">USE SWAGAT</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    {isVariantInCart ? (
                      <Button
                        variant="success"
                        size="lg"
                        fullWidth
                        onClick={() => navigate("/cart")}
                      >
                        GO TO BAG →
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        loading={addToCartMut.isPending}
                        leftIcon={<ShoppingBag className="h-4 w-4" />}
                        onClick={handleAddToBag}
                      >
                        ADD TO BAG
                      </Button>
                    )}
                  <button
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={() =>
                      toggleWishlistMut.mutate({
                        productId: product.id,
                        currentlyWishlisted: wishlisted,
                        productSnapshot: {
                          id: product.id,
                          slug: product.slug,
                          title: product.title,
                          brand: product.brand,
                          collaboration: product.collaboration,
                          gender: product.gender,
                          categorySlug: product.category.slug,
                          categoryName: product.category.name,
                          fit: product.fit,
                          pattern: product.pattern,
                          sellingPrice: product.sellingPrice,
                          mrp: product.mrp,
                          discountPercent: product.discountPercent,
                          ratingAvg: product.ratingAvg,
                          ratingCount: product.ratingCount,
                          isBestseller: product.isBestseller,
                          isNewArrival: product.isNewArrival,
                          primaryImageUrl: product.images[0]?.url ?? null,
                          colors,
                          availableSizes: sizeOptions.map((s) => s.label),
                        },
                      })
                    }
                    className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[0.5rem] border border-[#e0e0e0] bg-white hover:border-[#212121]"
                  >
                    <Heart
                      className="h-5 w-5"
                      fill={wishlisted ? "#ff1744" : "none"}
                      stroke={wishlisted ? "#ff1744" : "#212121"}
                    />
                  </button>
                  </div>
                </div>

                {/* Save Extra Offers */}
                <div className="border-t border-[#eeeeee] pt-4">
                  <h3 className="mb-3 text-sm font-bold text-[#212121]">
                    Save extra with these offers
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[0.75rem] border border-dashed border-[#bdbdbd] bg-[#fafafa] p-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#212121]">
                        <Tag className="h-3.5 w-3.5 text-[#ff6f00]" />
                        Coupon - SWAGAT
                      </div>
                      <p className="mt-1 text-[11px] text-[#757575]">
                        Flat ₹200 OFF on orders above ₹1499
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <Badge variant="offer">Save ₹200</Badge>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText("SWAGAT");
                            showToast("Copied coupon SWAGAT");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#212121] hover:underline"
                        >
                          Copy code
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-[0.75rem] border border-dashed border-[#bdbdbd] bg-[#fafafa] p-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#212121]">
                        <Tag className="h-3.5 w-3.5 text-[#ff6f00]" />
                        Buy 2 for 1199
                      </div>
                      <p className="mt-1 text-[11px] text-[#757575]">
                        Auto-applied combo offer on tees
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <Badge variant="offer">Save ₹199</Badge>
                        <Link
                          to="/men-t-shirts"
                          className="text-[11px] font-bold text-[#207bb4] hover:underline"
                        >
                          View Items &gt;
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Pincode */}
                <div className="border-t border-[#eeeeee] pt-4">
                  <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#212121]">
                    <MapPin className="h-4 w-4 text-[#757575]" />
                    Check for Delivery Details
                  </h3>
                  <form onSubmit={handleCheckPincode} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="Enter Pincode"
                      className="h-10 flex-1 rounded-[0.5rem] border border-[#e0e0e0] px-3 text-xs focus:border-[#212121] focus:outline-none"
                    />
                    <Button type="submit" variant="secondary" size="md">
                      Check
                    </Button>
                  </form>
                  {pincodeMsg ? (
                    <p className="mt-2 text-xs font-medium text-[#00a152]">{pincodeMsg}</p>
                  ) : (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#207bb4]">
                      <Truck className="h-3.5 w-3.5" />
                      {product.shipsInLabel} · Free shipping above ₹999
                    </p>
                  )}
                </div>

                {/* Key Highlights */}
                {product.highlights && Object.keys(product.highlights).length > 0 && (
                  <div className="border-t border-[#eeeeee] pt-4">
                    <h3 className="mb-3 text-sm font-bold text-[#212121]">Key Highlights</h3>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                      {Object.entries(product.highlights).map(([k, v]) => (
                        <div key={k} className="border-b border-[#f5f5f5] pb-2">
                          <p className="text-[11px] text-[#9e9e9e]">{k}</p>
                          <p className="text-xs font-semibold text-[#212121]">{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Accordions */}
                <div className="divide-y divide-[#eeeeee] border-t border-b border-[#eeeeee]">
                  {[
                    {
                      id: "description",
                      title: "Product Description",
                      body: product.description ?? "Premium everyday apparel.",
                    },
                    {
                      id: "care",
                      title: "Manufacture, Care and Fit",
                      body: product.careNotes ?? "Machine wash cold.",
                    },
                    {
                      id: "returns",
                      title: "15 Days Returns & Exchange",
                      body: "Easy 15-day returns and instant size exchanges on unworn items with tags intact.",
                    },
                  ].map((sec) => {
                    const isOpen = openAccordion === sec.id;
                    return (
                      <div key={sec.id} className="py-3">
                        <button
                          type="button"
                          onClick={() => setOpenAccordion(isOpen ? null : sec.id)}
                          className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-[#212121]"
                        >
                          <span>{sec.title}</span>
                          <ChevronDown
                            className={[
                              "h-4 w-4 text-[#757575] transition-transform",
                              isOpen ? "rotate-180" : "",
                            ].join(" ")}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2 text-xs leading-relaxed text-[#757575]">
                            {sec.body}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Trust Strip */}
                <div className="grid grid-cols-3 gap-3 rounded-[0.75rem] bg-[#fafafa] p-4 text-center text-[11px] font-semibold text-[#424242]">
                  <div className="flex flex-col items-center gap-1.5">
                    <ShieldCheck className="h-5 w-5 text-[#212121]" />
                    <span>Quality Assurance</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Banknote className="h-5 w-5 text-[#212121]" />
                    <span>100% Secure Payment</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <RotateCcw className="h-5 w-5 text-[#212121]" />
                    <span>Easy Returns</span>
                  </div>
                </div>
              </div>
            </div>
            <StyleThisProductSection productId={product.id} />
          </>
        )}
      </main>

      {/* Size Guide Modal */}
      {sizeGuideOpen && product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-[1rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3">
              <h3 className="text-base font-bold text-[#212121]">Size Guide</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="cursor-pointer rounded-full p-1 text-[#757575] hover:bg-[#f5f5f5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#212121]">{product.fit ?? "Regular Fit"}</p>
                <p className="text-[11px] text-[#757575]">Garment measurements</p>
              </div>
              <div className="inline-flex rounded-full border border-[#e0e0e0] p-0.5 text-xs font-semibold">
                {(["in", "cm"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setSizeUnit(u)}
                    className={[
                      "cursor-pointer rounded-full px-3 py-1",
                      sizeUnit === u ? "bg-[#fdd835] text-black" : "text-[#757575]",
                    ].join(" ")}
                  >
                    {u === "in" ? "Inches" : "Cms"}
                  </button>
                ))}
              </div>
            </div>

            <table className="mt-4 w-full text-center text-xs">
              <thead className="border-b border-[#eeeeee] bg-[#fafafa] font-bold text-[#212121]">
                <tr>
                  <th className="py-2">Size</th>
                  <th className="py-2">Chest</th>
                  <th className="py-2">Front Length</th>
                  <th className="py-2">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5f5f5]">
                {Object.entries(GARMENT_MEASUREMENTS).map(([sz, dims]) => {
                  const factor = sizeUnit === "cm" ? 2.54 : 1;
                  return (
                    <tr key={sz} className={selectedSize === sz ? "bg-[#fffde7] font-bold" : ""}>
                      <td className="py-2.5">{sz}</td>
                      <td className="py-2.5">{(dims.chest * factor).toFixed(1)}</td>
                      <td className="py-2.5">{(dims.length * factor).toFixed(1)}</td>
                      <td className="py-2.5">{(dims.sleeve * factor).toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
