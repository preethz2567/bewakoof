import { ChevronDown, Heart, LogOut, Package, Search, ShoppingBag, Smartphone, User } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCartDrawer } from "../../context/CartDrawerContext";
import { useCartQuery, useWishlistQuery } from "../../hooks/useCartWishlist";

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
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { openDrawer } = useCartDrawer();
  const { data: cartData } = useCartQuery();
  const { data: wishlistData } = useWishlistQuery();

  const resolvedUserName = userName ?? user?.fullName ?? null;
  const resolvedCartCount = cartCount ?? cartData?.totalQuantity ?? 0;
  const resolvedWishlistCount = wishlistCount ?? wishlistData?.totalItems ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearchSubmit?.(trimmed);
  };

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
        <div className="container-bwk flex h-14 items-center justify-between gap-6">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-8">
            <Link to="/" aria-label="Bewakoof home" className="shrink-0">
              <BewakoofWordmark />
            </Link>

            {variant !== "checkout" && (
              <nav className="flex items-center gap-6 text-[13px] font-semibold tracking-wider text-[#212121]">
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
                      className="relative flex h-14 items-center"
                    >
                      <Link
                        to={path}
                        className={[
                          "border-b-4 py-4 transition-colors",
                          isOpen
                            ? "border-[#fdd835] text-black"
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
              <form onSubmit={handleSubmit} className="relative w-full max-w-[340px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#757575]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by products"
                  className="h-9 w-full rounded-[0.375rem] border border-transparent bg-[#eaeaea] pr-3 pl-9 text-xs text-[#212121] placeholder:text-[#757575] focus:border-[#bdbdbd] focus:bg-white focus:outline-none"
                />
              </form>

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

        {/* Hover Mega-Menu Dropdown */}
        {variant === "storefront" && activeMenu && (
          <div className="absolute inset-x-0 top-full z-50 border-t border-[#eeeeee] bg-white shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
            <div className="container-bwk grid grid-cols-12 gap-8 py-6">
              <div className="col-span-9 grid grid-cols-3 gap-6">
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
    </header>
  );
}
