import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { fetchCategories, fetchProducts } from "../api/catalog";
import {
  useToggleWishlistMutation,
  useWishlistQuery,
} from "../hooks/useCartWishlist";
import {
  Button,
  CouponBanner,
  Footer,
  Navbar,
  ProductCard,
  SkeletonCard,
} from "../components/ui";

export interface ProductListingPageProps {
  presetGender?: "men" | "women";
  presetCategory?: string;
  pageTitle?: string;
  isSearchPage?: boolean;
}

const SORT_OPTIONS = [
  { key: "popular", label: "Popularity" },
  { key: "bestseller", label: "Bestseller" },
  { key: "new", label: "New Arrival" },
  { key: "price_desc", label: "Price : High to Low" },
  { key: "price_asc", label: "Price : Low to High" },
] as const;

const PRICE_RANGES = [
  { label: "Under ₹500", min: "0", max: "499" },
  { label: "₹500 – ₹999", min: "500", max: "999" },
  { label: "₹1,000 – ₹1,499", min: "1000", max: "1499" },
  { label: "₹1,500 & Above", min: "1500", max: "" },
];

const SIZE_OPTIONS = ["S", "M", "L", "XL", "2XL", "UK 7", "UK 8", "UK 9", "UK 10", "One Size"];

export function ProductListingPage({
  presetGender,
  presetCategory,
  pageTitle,
  isSearchPage = false,
}: ProductListingPageProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortOpen, setSortOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    size: true,
  });
  const { data: wishlistData } = useWishlistQuery();
  const toggleWishlistMut = useToggleWishlistMutation();
  const wishlistedIds = (wishlistData?.items ?? []).map((p) => p.id);

  const category = searchParams.get("category") ?? presetCategory ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const size = searchParams.get("size") ?? "";
  const q = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "popular";
  const page = Math.max(0, Number(searchParams.get("page") ?? "0") || 0);

  const [customMin, setCustomMin] = useState(minPrice);
  const [customMax, setCustomMax] = useState(maxPrice);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const {
    data: productsData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "products",
      {
        category,
        gender: presetGender ?? "",
        minPrice,
        maxPrice,
        size,
        q,
        sort,
        page,
      },
    ],
    queryFn: () =>
      fetchProducts({
        category: category || undefined,
        gender: category ? undefined : presetGender,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        size: size || undefined,
        q: q || undefined,
        sort,
        page,
        pageSize: 12,
      }),
  });

  const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === "") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (resetPage) next.set("page", "0");
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    if (q && isSearchPage) next.set("q", q);
    setCustomMin("");
    setCustomMax("");
    setSearchParams(next);
  };

  const activeCategoryObj = categories.find((c) => c.slug === category);
  const heading = isSearchPage
    ? `Search Results For : "${q || "All"}"`
    : activeCategoryObj?.name ?? pageTitle ?? "All Products";

  const currentSortLabel =
    SORT_OPTIONS.find((s) => s.key === sort)?.label ?? "Popularity";

  const hasActiveFilters = Boolean(
    (!presetCategory && category) || minPrice || maxPrice || size || (!isSearchPage && q)
  );

  const toggleWishlist = (id: number) => {
    const product = productsData?.items.find((p) => p.id === id);
    toggleWishlistMut.mutate({
      productId: id,
      currentlyWishlisted: wishlistedIds.includes(id),
      productSnapshot: product,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        variant="storefront"
        showUtilityBar={false}
        searchQuery={q}
        onSearchSubmit={(term) => navigate(`/search?q=${encodeURIComponent(term)}`)}
      />

      {/* Free Shipping Bar (shown on category PLPs, omitted on /search) */}
      {!isSearchPage && (
        <div className="bg-[#1b74b8] py-2 text-center text-xs font-bold tracking-wide text-white">
          <span className="inline-flex items-center gap-2">
            <Truck className="h-4 w-4" />
            FREE SHIPPING on all orders above ₹999
          </span>
        </div>
      )}

      <CouponBanner />

      <main className="container-bwk py-6">
        {/* Breadcrumb */}
        {!isSearchPage && (
          <nav className="mb-4 flex items-center gap-2 text-xs text-[#757575]">
            <Link to="/" className="hover:text-[#212121]">
              Home
            </Link>
            <span>&gt;</span>
            <span className="font-medium text-[#212121]">{heading}</span>
          </nav>
        )}

        {/* Title & Sort Row */}
        <div className="mb-6 flex items-center justify-between border-b border-[#eeeeee] pb-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-bold text-[#212121]">{heading}</h1>
            {productsData && (
              <span className="text-sm font-medium text-[#757575]">
                {productsData.totalItems} Products
              </span>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSortOpen((o) => !o)}
              className="flex cursor-pointer items-center gap-2 rounded-[0.25rem] border border-[#e0e0e0] bg-white px-4 py-2 text-xs font-medium text-[#212121] transition-colors hover:border-[#bdbdbd]"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#757575]" />
              <span className="text-[#757575]">Sort by :</span>
              <span className="font-bold">{currentSortLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#757575]" />
            </button>

            {sortOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-52 rounded-[0.5rem] border border-[#e0e0e0] bg-white py-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      updateParams({ sort: opt.key });
                      setSortOpen(false);
                    }}
                    className={[
                      "block w-full cursor-pointer px-4 py-2 text-left text-xs transition-colors hover:bg-[#fafafa]",
                      sort === opt.key
                        ? "font-bold text-[#207bb4]"
                        : "font-medium text-[#212121]",
                    ].join(" ")}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2-Column PLP Body */}
        <div className="grid grid-cols-12 gap-8">
          {/* Left Filter Sidebar */}
          <aside className="col-span-3">
            <div className="sticky top-20 space-y-1">
              <div className="flex items-center justify-between border-b border-[#eeeeee] pb-3">
                <h2 className="text-[15px] font-bold tracking-wide text-[#212121]">
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="cursor-pointer text-xs font-semibold text-[#207bb4] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="border-b border-[#eeeeee] py-3.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((s) => ({ ...s, category: !s.category }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-[#212121] uppercase"
                >
                  <span>Category</span>
                  <ChevronDown
                    className={[
                      "h-4 w-4 text-[#757575] transition-transform",
                      openSections.category ? "rotate-180" : "",
                    ].join(" ")}
                  />
                </button>
                {openSections.category && (
                  <ul className="mt-3 space-y-2">
                    {categories.map((cat) => {
                      const active = category === cat.slug;
                      return (
                        <li key={cat.id}>
                          <button
                            type="button"
                            onClick={() =>
                              updateParams({ category: active ? null : cat.slug })
                            }
                            className="flex w-full cursor-pointer items-center justify-between text-left text-xs"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={[
                                  "flex h-4 w-4 items-center justify-center rounded border",
                                  active
                                    ? "border-[#fdd835] bg-[#fdd835] text-black"
                                    : "border-[#bdbdbd] bg-white",
                                ].join(" ")}
                              >
                                {active && <span className="h-2 w-2 rounded-xs bg-black" />}
                              </span>
                              <span
                                className={
                                  active ? "font-bold text-[#212121]" : "text-[#424242]"
                                }
                              >
                                {cat.name}
                              </span>
                            </span>
                            <span className="text-[11px] text-[#9e9e9e]">
                              ({cat.productCount})
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Price Filter */}
              <div className="border-b border-[#eeeeee] py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenSections((s) => ({ ...s, price: !s.price }))}
                  className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-[#212121] uppercase"
                >
                  <span>Price</span>
                  <ChevronDown
                    className={[
                      "h-4 w-4 text-[#757575] transition-transform",
                      openSections.price ? "rotate-180" : "",
                    ].join(" ")}
                  />
                </button>
                {openSections.price && (
                  <div className="mt-3 space-y-2.5">
                    {PRICE_RANGES.map((range) => {
                      const active = minPrice === range.min && maxPrice === range.max;
                      return (
                        <button
                          key={range.label}
                          type="button"
                          onClick={() => {
                            if (active) {
                              setCustomMin("");
                              setCustomMax("");
                              updateParams({ minPrice: null, maxPrice: null });
                            } else {
                              setCustomMin(range.min);
                              setCustomMax(range.max);
                              updateParams({
                                minPrice: range.min || null,
                                maxPrice: range.max || null,
                              });
                            }
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 text-left text-xs"
                        >
                          <span
                            className={[
                              "flex h-4 w-4 items-center justify-center rounded border",
                              active
                                ? "border-[#fdd835] bg-[#fdd835]"
                                : "border-[#bdbdbd] bg-white",
                            ].join(" ")}
                          >
                            {active && <span className="h-2 w-2 rounded-xs bg-black" />}
                          </span>
                          <span className={active ? "font-bold text-[#212121]" : "text-[#424242]"}>
                            {range.label}
                          </span>
                        </button>
                      );
                    })}

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={0}
                        placeholder="Min"
                        value={customMin}
                        onChange={(e) => setCustomMin(e.target.value)}
                        className="h-8 w-20 rounded border border-[#e0e0e0] px-2 text-xs focus:border-[#212121] focus:outline-none"
                      />
                      <span className="text-xs text-[#9e9e9e]">-</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Max"
                        value={customMax}
                        onChange={(e) => setCustomMax(e.target.value)}
                        className="h-8 w-20 rounded border border-[#e0e0e0] px-2 text-xs focus:border-[#212121] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateParams({
                            minPrice: customMin || null,
                            maxPrice: customMax || null,
                          })
                        }
                        className="h-8 cursor-pointer rounded bg-[#212121] px-2.5 text-[11px] font-bold text-white hover:bg-black"
                      >
                        Go
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Size Filter */}
              <div className="border-b border-[#eeeeee] py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenSections((s) => ({ ...s, size: !s.size }))}
                  className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-[#212121] uppercase"
                >
                  <span>Sizes</span>
                  <ChevronDown
                    className={[
                      "h-4 w-4 text-[#757575] transition-transform",
                      openSections.size ? "rotate-180" : "",
                    ].join(" ")}
                  />
                </button>
                {openSections.size && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SIZE_OPTIONS.map((sz) => {
                      const active = size === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateParams({ size: active ? null : sz })}
                          className={[
                            "cursor-pointer rounded-[0.375rem] border px-2.5 py-1 text-xs font-semibold transition-colors",
                            active
                              ? "border-[#fdd835] bg-[#fdd835] text-black"
                              : "border-[#e0e0e0] bg-white text-[#424242] hover:border-[#212121]",
                          ].join(" ")}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Right Product Grid */}
          <section className="col-span-9">
            {isError && (
              <div className="rounded-[0.75rem] border border-[#ffcdd2] bg-[#ffebee] p-6 text-sm text-[#c62828]">
                {error instanceof Error ? error.message : "Failed to load products"}
              </div>
            )}

            {isLoading && (
              <div className="grid grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <SkeletonCard key={idx} />
                ))}
              </div>
            )}

            {!isLoading && productsData && productsData.items.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-[0.75rem] border border-[#eeeeee] bg-[#fafafa] py-20 text-center">
                <p className="text-lg font-bold text-[#212121]">
                  No matching products found
                </p>
                <p className="mt-1 text-xs text-[#757575]">
                  Try clearing some filters or adjusting your price range.
                </p>
                <Button variant="primary" size="md" onClick={clearAllFilters} className="mt-5">
                  Clear All Filters
                </Button>
              </div>
            )}

            {!isLoading && productsData && productsData.items.length > 0 && (
              <>
                <div className="grid grid-cols-3 gap-6">
                  {productsData.items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={wishlistedIds.includes(product.id)}
                      onToggleWishlist={toggleWishlist}
                      onClick={(p) => navigate(`/products/${p.id}`)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {productsData.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2 border-t border-[#eeeeee] pt-6">
                    <button
                      type="button"
                      disabled={page <= 0}
                      onClick={() => updateParams({ page: String(page - 1) }, false)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[0.375rem] border border-[#e0e0e0] px-3 text-xs font-semibold text-[#212121] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#212121]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    {Array.from({ length: productsData.totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => updateParams({ page: String(idx) }, false)}
                        className={[
                          "h-9 min-w-[36px] cursor-pointer rounded-[0.375rem] border px-3 text-xs font-bold transition-colors",
                          page === idx
                            ? "border-[#fdd835] bg-[#fdd835] text-black"
                            : "border-[#e0e0e0] bg-white text-[#212121] hover:border-[#212121]",
                        ].join(" ")}
                      >
                        {idx + 1}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={!productsData.hasNext}
                      onClick={() => updateParams({ page: String(page + 1) }, false)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[0.375rem] border border-[#e0e0e0] px-3 text-xs font-semibold text-[#212121] disabled:cursor-not-allowed disabled:opacity-40 hover:border-[#212121]"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
