import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Clock, Heart, LogOut, Package, Search, ShoppingBag, Smartphone, Tag, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchCategories, fetchSearchSuggestions } from "../../api/catalog";
import { useAuth } from "../../context/AuthContext";
import { useCartDrawer } from "../../context/CartDrawerContext";
import { useCartQuery, useWishlistQuery } from "../../hooks/useCartWishlist";
import { OffersStrip } from "./OffersBanner";

const RECENT_SEARCHES_KEY = "bwk_recent_searches";
const MAX_RECENT_SEARCHES = 6;

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string): string[] {
  const trimmed = term.trim();
  if (!trimmed) return loadRecentSearches();
  const next = [
    trimmed,
    ...loadRecentSearches().filter((t) => t.toLowerCase() !== trimmed.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export type NavbarVariant = "storefront" | "auth" | "checkout";

export interface NavbarProps {
  variant?: NavbarVariant;
  cartCount?: number;
  wishlistCount?: number;
  showUtilityBar?: boolean;
  userName?: string | null;
  searchQuery?: string;
  onSearchSubmit?: (query: string) => void;
}

interface MegaMenuColumn {
  heading: string;
  links: { label: string; to: string }[];
}

const MEGA_MENUS: Record<"MEN" | "WOMEN" | "ACCESSORIES", { columns: MegaMenuColumn[]; specials: string[] }> = {
  MEN: {
    columns: [
      {
        heading: "Topwear",
        links: [
          { label: "Oversized T-Shirts", to: "/men-clothing?q=oversized" },
          { label: "Printed T-Shirts", to: "/men-t-shirts" },
          { label: "Solid Plain T-Shirts", to: "/men-t-shirts" },
          { label: "Full Sleeve T-Shirts", to: "/men-t-shirts" },
          { label: "Hoodies & Sweatshirts", to: "/men-hoodies-sweatshirts" },
          { label: "Jackets & Sweaters", to: "/men-hoodies-sweatshirts" },
        ],
      },
      {
        heading: "Bottomwear",
        links: [
          { label: "Cargo Joggers", to: "/men-joggers" },
          { label: "Oversized Joggers", to: "/men-joggers" },
          { label: "Slim Straight Jeans", to: "/men-joggers" },
          { label: "Track Pants", to: "/men-joggers" },
          { label: "Chino Shorts", to: "/men-joggers" },
        ],
      },
      {
        heading: "Footwear & Collabs",
        links: [
          { label: "Casual Sneakers", to: "/accessories" },
          { label: "Printed Sliders", to: "/accessories" },
          { label: "Bewakoof Heavy Duty®", to: "/men-clothing?q=heavy+duty" },
          { label: "Bewakoof Air® 1.0", to: "/men-clothing?q=air" },
        ],
      },
    ],
    specials: ["Bestsellers", "New Arrivals", "Winter Steals", "Buy 2 for ₹1199"],
  },
  WOMEN: {
    columns: [
      {
        heading: "Topwear",
        links: [
          { label: "Boyfriend T-Shirts", to: "/women-t-shirts" },
          { label: "Oversized T-Shirts", to: "/women-t-shirts" },
          { label: "Crop Tops", to: "/women-t-shirts" },
          { label: "Tank Tops", to: "/women-t-shirts" },
          { label: "Hoodies & Sweatshirts", to: "/women-hoodies-dresses" },
        ],
      },
      {
        heading: "Dresses & Bottoms",
        links: [
          { label: "T-Shirt Midi Dresses", to: "/women-hoodies-dresses" },
          { label: "Co-ord Sets", to: "/women-hoodies-dresses" },
          { label: "Winter Sweaters", to: "/women-hoodies-dresses" },
          { label: "Puffer Jackets", to: "/women-hoodies-dresses" },
        ],
      },
      {
        heading: "Collections",
        links: [
          { label: "Harry Potter Merch", to: "/women-clothing?q=harry+potter" },
          { label: "Looney Tunes", to: "/women-clothing?q=looney+tunes" },
          { label: "Peanuts", to: "/women-clothing?q=peanuts" },
        ],
      },
    ],
    specials: ["Bestsellers", "New Arrivals", "Co-ord Sets", "Clearance"],
  },
  ACCESSORIES: {
    columns: [
      {
        heading: "Footwear",
        links: [
          { label: "Suede Sneakers", to: "/accessories" },
          { label: "Colorblock Sneakers", to: "/accessories" },
          { label: "Velcro Sliders", to: "/accessories" },
        ],
      },
      {
        heading: "Caps & Bags",
        links: [
          { label: "Embroidered Caps", to: "/accessories" },
          { label: "Sling Bags", to: "/accessories" },
          { label: "Official Collab Caps", to: "/accessories" },
        ],
      },
    ],
    specials: ["Bewakoof X King", "Harry Potter Caps", "Buy 2 Get 10% Off"],
  },
};

export function BewakoofWordmark({ light = false }: { light?: boolean }) {
  const [logoErr, setLogoErr] = useState(false);

  if (!logoErr) {
    return (
      <img
        src="https://images.bewakoof.com/web/ic-desktop-bwkf-trademark-logo.svg"
        alt="Bewakoof"
        onError={() => setLogoErr(true)}
        className={[
          "h-[19px] w-auto select-none object-contain",
          light ? "brightness-0 invert" : "",
        ].join(" ")}
      />
    );
  }

  return (
    <span
      className={[
        "font-[var(--font-display)] text-[22px] font-extrabold tracking-tight lowercase select-none",
        light ? "text-[#fdd835]" : "text-[#000000]",
      ].join(" ")}
    >
      bewakoof<sup className="ml-0.5 text-[10px] font-bold">®</sup>
    </span>
  );
}

export function Navbar({
  variant = "storefront",
  cartCount,
  wishlistCount,
  showUtilityBar = true,
  userName = null,
  searchQuery = "",
  onSearchSubmit,
}: NavbarProps) {
  const [activeMenu, setActiveMenu] = useState<"MEN" | "WOMEN" | "ACCESSORIES" | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [query, setQuery] = useState(searchQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { openDrawer } = useCartDrawer();
  const { data: cartData } = useCartQuery();
  const { data: wishlistData } = useWishlistQuery();

  const { data: categoryTree = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
    enabled: variant === "storefront",
  });

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const { data: suggestData, isFetching: suggestFetching } = useQuery({
    queryKey: ["search-suggest", debouncedQuery],
    queryFn: () => fetchSearchSuggestions(debouncedQuery),
    enabled: variant === "storefront" && debouncedQuery.length >= 1,
    staleTime: 30_000,
  });

  const resolvedUserName = userName ?? user?.fullName ?? null;
  const resolvedCartCount = cartCount ?? cartData?.totalQuantity ?? 0;
  const resolvedWishlistCount = wishlistCount ?? wishlistData?.totalItems ?? 0;

  const executeSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches(saveRecentSearch(trimmed));
    setSearchOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const removeRecent = (term: string) => {
    const next = recentSearches.filter((t) => t !== term);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const clearRecents = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore
    }
  };

  const menuCategories = activeMenu
    ? categoryTree.filter((c) => {
        const scope = c.genderScope?.toLowerCase() ?? "";
        if (activeMenu === "MEN") return scope === "men" || scope === "unisex";
        if (activeMenu === "WOMEN") return scope === "women" || scope === "unisex";
        return scope === "accessories" || scope === "unisex" || c.slug.includes("accessor");
      })
    : [];

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_#e0e0e0]">
      {/* Top Utility Bar */}
      {variant === "storefront" && showUtilityBar && (
        <div className="bg-[#eeeeee] text-[11px] font-medium text-[#424242]">
          <div className="container-bwk flex h-7 items-center justify-between">
            <div className="flex items-center gap-5">
              <Link to="/campaign/delights-coupons-discounts-offers-sale" className="hover:text-black">
                Offers
              </Link>
              <Link to="/fanbook-testimonial-reviews" className="hover:text-black">
                Fanbook
              </Link>
              <span className="inline-flex items-center gap-1 hover:text-black">
                <Smartphone className="h-3 w-3" />
                Download App
              </span>
              <span className="hover:text-black">Find a store near me</span>
            </div>
            <div className="flex items-center gap-5">
              <Link to="/contact-us" className="hover:text-black">
                Contact Us
              </Link>
              <Link to="/orders" className="hover:text-black">
                Track Order
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Nav Row */}
      <div
        className="relative bg-white"
        onMouseLeave={() => setActiveMenu(null)}
      >
        <div className="container-bwk flex h-[60px] items-center justify-between gap-6">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-8">
            <Link to="/" aria-label="Bewakoof home" className="shrink-0">
              <BewakoofWordmark />
            </Link>

            {variant !== "checkout" && (
              <nav className="flex items-center gap-6 text-[13px] font-medium tracking-[0.04em] text-[#212121]">
                {(["MEN", "WOMEN", "ACCESSORIES"] as const).map((item) => {
                  const path =
                    item === "MEN"
                      ? "/men-clothing"
                      : item === "WOMEN"
                      ? "/women-clothing"
                      : "/accessories";
                  const isOpen = activeMenu === item;
                  return (
                    <div
                      key={item}
                      onMouseEnter={() => variant === "storefront" && setActiveMenu(item)}
                      className="relative flex h-[60px] items-center"
                    >
                      <Link
                        to={path}
                        className={[
                          "border-b-[3px] py-4 transition-colors duration-150",
                          isOpen
                            ? "border-[#fdd835] font-semibold text-black"
                            : "border-transparent hover:border-[#fdd835]",
                        ].join(" ")}
                      >
                        {item}
                      </Link>
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Right: Search + Account/Wishlist/Bag */}
          {variant === "storefront" && (
            <div className="flex flex-1 items-center justify-end gap-5">
              <div ref={searchBoxRef} className="relative w-full max-w-[360px]">
                <form onSubmit={handleSubmit} className="relative w-full">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#757575]" />
                  <input
                    type="search"
                    value={query}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder="Search by product, category or collection"
                    className="h-10 w-full rounded-[0.5rem] border border-transparent bg-[#f5f5f5] pr-3 pl-9 text-xs text-[#212121] placeholder:text-[#757575] transition-colors focus:border-[#bdbdbd] focus:bg-white focus:outline-none"
                  />
                </form>

                {/* Autocomplete & Recent Searches Dropdown */}
                {searchOpen && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-[0.5rem] border border-[#e0e0e0] bg-white shadow-[0_14px_28px_rgba(0,0,0,0.14)]">
                    {query.trim().length === 0 ? (
                      <div className="p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[11px] font-bold tracking-wider text-[#757575] uppercase">
                            Recent Searches
                          </span>
                          {recentSearches.length > 0 && (
                            <button
                              type="button"
                              onClick={clearRecents}
                              className="cursor-pointer text-[11px] font-semibold text-[#42a2a2] hover:underline"
                            >
                              Clear all
                            </button>
                          )}
                        </div>
                        {recentSearches.length === 0 ? (
                          <p className="py-3 text-center text-xs text-[#9e9e9e]">
                            Try searching for "oversized", "joggers", or "hoodies"
                          </p>
                        ) : (
                          <ul className="space-y-1">
                            {recentSearches.map((term) => (
                              <li
                                key={term}
                                className="flex items-center justify-between rounded px-2 py-1.5 hover:bg-[#fafafa]"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuery(term);
                                    executeSearch(term);
                                  }}
                                  className="flex flex-1 cursor-pointer items-center gap-2 text-left text-xs text-[#212121]"
                                >
                                  <Clock className="h-3.5 w-3.5 text-[#9e9e9e]" />
                                  <span className="truncate">{term}</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove ${term}`}
                                  onClick={() => removeRecent(term)}
                                  className="cursor-pointer p-1 text-[#9e9e9e] hover:text-[#212121]"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <div className="max-h-[420px] overflow-y-auto">
                        {suggestFetching && !suggestData ? (
                          <div className="p-4 text-center text-xs text-[#757575]">
                            Searching...
                          </div>
                        ) : suggestData && suggestData.totalCount > 0 ? (
                          <div className="divide-y divide-[#f0f0f0]">
                            {suggestData.categories.length > 0 && (
                              <div className="p-2.5">
                                <p className="px-2 pb-1 text-[10px] font-bold tracking-wider text-[#9e9e9e] uppercase">
                                  Categories
                                </p>
                                {suggestData.categories.map((cat) => (
                                  <Link
                                    key={cat.id}
                                    to={`/products?category=${encodeURIComponent(cat.slug)}`}
                                    onClick={() => {
                                      setRecentSearches(saveRecentSearch(cat.name));
                                      setSearchOpen(false);
                                    }}
                                    className="flex items-center justify-between rounded px-2 py-1.5 text-xs font-medium text-[#212121] hover:bg-[#fffef2]"
                                  >
                                    <span className="flex items-center gap-2">
                                      <Tag className="h-3.5 w-3.5 text-[#fdd835]" />
                                      <span>{cat.name}</span>
                                    </span>
                                    <span className="text-[10px] font-semibold text-[#757575] uppercase">
                                      {cat.genderScope}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            )}

                            {suggestData.products.length > 0 && (
                              <div className="p-2.5">
                                <p className="px-2 pb-1 text-[10px] font-bold tracking-wider text-[#9e9e9e] uppercase">
                                  Products
                                </p>
                                {suggestData.products.map((prod) => (
                                  <Link
                                    key={prod.id}
                                    to={`/products/${prod.id}`}
                                    onClick={() => {
                                      setRecentSearches(saveRecentSearch(query.trim() || prod.title));
                                      setSearchOpen(false);
                                    }}
                                    className="flex items-center gap-3 rounded px-2 py-2 hover:bg-[#fafafa]"
                                  >
                                    <div className="h-10 w-8 shrink-0 overflow-hidden rounded bg-[#f5f5f5]">
                                      {prod.imageUrl ? (
                                        <img
                                          src={prod.imageUrl}
                                          alt={prod.title}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : null}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-semibold text-[#212121]">
                                        {prod.title}
                                      </p>
                                      <p className="text-[11px] text-[#757575]">
                                        {prod.brand}
                                        {prod.categoryName ? ` • ${prod.categoryName}` : ""}
                                      </p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                      <p className="text-xs font-bold text-[#212121]">
                                        ₹{Math.round(prod.price)}
                                      </p>
                                      {prod.discountPercent > 0 && (
                                        <p className="text-[10px] font-semibold text-[#00a152]">
                                          {prod.discountPercent}% OFF
                                        </p>
                                      )}
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => executeSearch(query)}
                              className="w-full cursor-pointer bg-[#fafafa] px-4 py-2.5 text-center text-xs font-bold text-[#42a2a2] hover:bg-[#f0f0f0]"
                            >
                              View all results for &ldquo;{query.trim()}&rdquo; →
                            </button>
                          </div>
                        ) : (
                          <div className="p-4 text-center text-xs text-[#757575]">
                            No matches for &ldquo;{query.trim()}&rdquo;. Press Enter to search all products.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <span className="h-5 w-px bg-[#e0e0e0]" />

              {isAuthenticated && resolvedUserName ? (
                <div
                  className="relative"
                  onMouseLeave={() => setUserMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((o) => !o)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#212121] hover:text-black"
                  >
                    <User className="h-4 w-4" />
                    <span className="max-w-[110px] truncate">{resolvedUserName}</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 z-50 mt-2 w-44 rounded-[0.5rem] border border-[#e0e0e0] bg-white py-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#212121] hover:bg-[#fafafa]"
                      >
                        <User className="h-3.5 w-3.5 text-[#757575]" />
                        Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#212121] hover:bg-[#fafafa]"
                      >
                        <Package className="h-3.5 w-3.5 text-[#757575]" />
                        Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#212121] hover:bg-[#fafafa]"
                      >
                        <Heart className="h-3.5 w-3.5 text-[#757575]" />
                        Wishlist
                      </Link>
                      <div className="my-1 border-t border-[#eeeeee]" />
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                          navigate("/");
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-xs font-semibold text-[#ff1744] hover:bg-[#ffebee]"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to={`/login?src=${encodeURIComponent(location.pathname + location.search)}`}
                  className="text-xs font-semibold tracking-wide text-[#212121] uppercase hover:text-black"
                >
                  LOGIN
                </Link>
              )}

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative p-1 text-[#212121] hover:text-black"
              >
                <Heart className="h-5 w-5" />
                {resolvedWishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#fdd835] px-1 text-[10px] font-bold text-black">
                    {resolvedWishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                aria-label="Shopping Bag"
                onClick={openDrawer}
                className="relative cursor-pointer p-1 text-[#212121] hover:text-black"
              >
                <ShoppingBag className="h-5 w-5" />
                {resolvedCartCount > 0 && (
                  <span className="absolute -top-0.5 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#fdd835] px-1 text-[10px] font-bold text-black">
                    {resolvedCartCount}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Hover Mega-Menu Dropdown (powered by live category tree + curated links) */}
        {variant === "storefront" && activeMenu && (
          <div className="absolute inset-x-0 top-full z-50 border-t border-[#eeeeee] bg-white shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
            <div className="container-bwk grid grid-cols-12 gap-8 py-6">
              <div className="col-span-3 border-r border-[#eeeeee] pr-6">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#212121] uppercase">
                  Shop {activeMenu} Categories
                </h4>
                <ul className="space-y-2">
                  {menuCategories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        to={`/products?category=${encodeURIComponent(cat.slug)}`}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center justify-between text-xs text-[#424242] transition-colors hover:font-semibold hover:text-[#212121]"
                      >
                        <span>{cat.name}</span>
                        <span className="rounded bg-[#f5f5f5] px-1.5 py-0.5 text-[10px] font-semibold text-[#757575]">
                          {cat.productCount}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-6 grid grid-cols-3 gap-6">
                {MEGA_MENUS[activeMenu].columns.map((col) => (
                  <div key={col.heading}>
                    <h4 className="mb-3 text-xs font-bold tracking-wider text-[#212121] uppercase">
                      {col.heading}
                    </h4>
                    <ul className="space-y-2">
                      {col.links.map((lnk) => (
                        <li key={lnk.label}>
                          <Link
                            to={lnk.to}
                            onClick={() => setActiveMenu(null)}
                            className="text-xs text-[#757575] transition-colors hover:font-semibold hover:text-[#212121]"
                          >
                            {lnk.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="col-span-3 border-l border-[#eeeeee] pl-6">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#212121] uppercase">
                  Specials
                </h4>
                <ul className="space-y-2">
                  {MEGA_MENUS[activeMenu].specials.map((sp) => (
                    <li key={sp}>
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-[#212121]">
                        <span className="h-2 w-2 rounded-full bg-[#fdd835]" />
                        {sp}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rotating Offers Strip */}
      {variant === "storefront" && <OffersStrip />}
    </header>
  );
}
