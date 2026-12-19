import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchCategories, fetchProducts } from "../api/catalog";
import {
  BewakoofWordmark,
  CouponBanner,
  Footer,
  Navbar,
  ProductCard,
  SkeletonCard,
} from "../components/ui";
import { useToggleWishlistMutation, useWishlistQuery } from "../hooks/useCartWishlist";

type GenderTab = "men" | "women";

const QUICK_STRIP_LINKS = [
  { label: "CLEARANCE", to: "/products?sort=price_asc" },
  { label: "ACCESSORIES", to: "/accessories" },
  { label: "SNEAKERS", to: "/accessories" },
  { label: "OFFICIAL MERCH", to: "/products?q=marvel" },
  { label: "BEWAKOOF AIR", to: "/products?q=air" },
  { label: "HEAVY DUTY", to: "/products?q=heavy" },
  { label: "BESTSELLERS", to: "/products?sort=bestseller" },
];

const HERO_SLIDES: Record<
  GenderTab,
  {
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    bg: string;
    imageUrl: string;
    to: string;
  }[]
> = {
  men: [
    {
      id: "m1",
      eyebrow: "OFFICIAL COLLAB",
      title: "INTO THE WILD",
      subtitle: "Oversized Graphic Tees",
      bg: "from-[#0f172a] to-[#1e293b]",
      imageUrl: "https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-06_1.jpg",
      to: "/men-t-shirts",
    },
    {
      id: "m2",
      eyebrow: "DECEMBER ESSENTIALS",
      title: "HOODIES & SWEATS",
      subtitle: "Heavy Duty 320 GSM Fleece",
      bg: "from-[#9a3412] to-[#ea580c]",
      imageUrl:
        "https://images.bewakoof.com/t320/men-s-green-oversized-sweater-644648-1757408064-1.jpg",
      to: "/men-hoodies-sweatshirts",
    },
    {
      id: "m3",
      eyebrow: "CERTIFIED COOL",
      title: "BOXY FIT SHIRTS",
      subtitle: "Streetwear Layers & Cargos",
      bg: "from-[#1d4ed8] to-[#1e40af]",
      imageUrl: "https://images.bewakoof.com/t1080/1007399_2026-11-30t12-41-27_1.jpg",
      to: "/men-joggers",
    },
    {
      id: "m4",
      eyebrow: "STREETWEAR DROPS",
      title: "SUEDE SNEAKERS",
      subtitle: "Colorblock & Classic Lows",
      bg: "from-[#18181b] to-[#3f3f46]",
      imageUrl: "https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-19_1.jpg",
      to: "/accessories",
    },
  ],
  women: [
    {
      id: "w1",
      eyebrow: "TRENDING NOW",
      title: "BOYFRIEND TEES",
      subtitle: "100% Combed Cotton",
      bg: "from-[#831843] to-[#be185d]",
      imageUrl:
        "https://images.bewakoof.com/t320/women-s-mellow-rose-pink-awesome-graphic-printed-boyfriend-t-shirt-687587-1758525046-1.jpg",
      to: "/women-t-shirts",
    },
    {
      id: "w2",
      eyebrow: "WINTER STEALS",
      title: "COZY OVERSIZED",
      subtitle: "Sweatshirts & Joggers",
      bg: "from-[#065f46] to-[#047857]",
      imageUrl:
        "https://images.bewakoof.com/t320/women-s-green-oversized-joggers-646700-1764659406-1.jpg",
      to: "/women-hoodies-dresses",
    },
    {
      id: "w3",
      eyebrow: "WIZARDING WORLD",
      title: "OFFICIAL MERCH",
      subtitle: "Harry Potter & Looney Tunes",
      bg: "from-[#312e81] to-[#4338ca]",
      imageUrl:
        "https://images.bewakoof.com/t320/women-s-black-lumos-graphic-printed-boyfriend-t-shirt-589157-1764335335-1.jpg",
      to: "/women-clothing",
    },
    {
      id: "w4",
      eyebrow: "EVERYDAY EDIT",
      title: "CARGO JOGGERS",
      subtitle: "Super Loose & Relaxed Fits",
      bg: "from-[#7c2d12] to-[#b45309]",
      imageUrl:
        "https://images.bewakoof.com/t320/women-s-beige-oversized-cargo-joggers-609813-1751010526-1.jpg",
      to: "/women-hoodies-dresses",
    },
  ],
};

export function HomePage() {
  const [selectedGender, setSelectedGender] = useState<GenderTab | null>(null);
  const [heroOffset, setHeroOffset] = useState(0);
  const navigate = useNavigate();

  const { data: wishlistData } = useWishlistQuery();
  const toggleWishlistMut = useToggleWishlistMutation();
  const wishlistedIds = (wishlistData?.items ?? []).map((p) => p.id);

  const activeGender: GenderTab = selectedGender ?? "men";

  const { data: bestsellersData, isLoading: bestsellersLoading } = useQuery({
    queryKey: ["home-bestsellers", activeGender],
    queryFn: () =>
      fetchProducts({
        gender: activeGender,
        sort: "bestseller",
        page: 0,
        pageSize: 8,
      }),
    enabled: selectedGender !== null,
  });

  const { data: newArrivalsData, isLoading: newArrivalsLoading } = useQuery({
    queryKey: ["home-new-arrivals", activeGender],
    queryFn: () =>
      fetchProducts({
        gender: activeGender,
        sort: "new",
        page: 0,
        pageSize: 4,
      }),
    enabled: selectedGender !== null,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    enabled: selectedGender !== null,
  });

  const slides = HERO_SLIDES[activeGender];
  const visibleSlides = [
    slides[heroOffset % slides.length],
    slides[(heroOffset + 1) % slides.length],
    slides[(heroOffset + 2) % slides.length],
  ];

  // State 1: Root Yellow Diagonal-Grid Gender Gate
  if (selectedGender === null) {
    return (
      <div className="min-h-screen bg-[#fdd835]">
        <Navbar variant="storefront" />

        <main
          className="relative flex min-h-[calc(100vh-120px)] flex-col items-center justify-between overflow-hidden px-6 pt-10 pb-8"
          style={{
            backgroundColor: "#fdd835",
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.18) 0, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 48px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.18) 0, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 48px)",
          }}
        >
          {/* Center Hero */}
          <div className="z-10 flex flex-col items-center text-center">
            <BewakoofWordmark />
            <h1 className="mt-2 font-[var(--font-display)] text-[44px] font-black tracking-tight text-[#212121] uppercase leading-none">
              SHOP FOR
            </h1>

            {/* MEN & WOMEN Portrait Gate Cards */}
            <div className="mt-7 grid grid-cols-2 gap-8">
              <button
                type="button"
                onClick={() => {
                  setSelectedGender("men");
                  setHeroOffset(0);
                }}
                className="group relative flex w-[270px] cursor-pointer flex-col overflow-hidden rounded-[1rem] border-2 border-white/80 bg-[#fff9c4] shadow-[0_14px_30px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:-translate-y-1.5"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#f5f5f5]">
                  <img
                    src="https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-06_1.jpg"
                    alt="Shop Men"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="w-full bg-gradient-to-b from-[#fff59d] to-[#fdd835] py-3.5 text-center text-lg font-extrabold tracking-widest text-[#212121] uppercase">
                  MEN
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedGender("women");
                  setHeroOffset(0);
                }}
                className="group relative flex w-[270px] cursor-pointer flex-col overflow-hidden rounded-[1rem] border-2 border-white/80 bg-[#fff9c4] shadow-[0_14px_30px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:-translate-y-1.5"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#f5f5f5]">
                  <img
                    src="https://images.bewakoof.com/t320/women-s-mellow-rose-pink-awesome-graphic-printed-boyfriend-t-shirt-687587-1758525046-1.jpg"
                    alt="Shop Women"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="w-full bg-gradient-to-b from-[#fff59d] to-[#fdd835] py-3.5 text-center text-lg font-extrabold tracking-widest text-[#212121] uppercase">
                  WOMEN
                </div>
              </button>
            </div>

            <div className="mt-6 flex items-center gap-4 text-xs font-bold text-[#212121]">
              <Link
                to="/accessories"
                className="rounded-full bg-white/85 px-4 py-1.5 shadow-xs transition hover:bg-white"
              >
                Explore Accessories &amp; Sneakers →
              </Link>
              <Link
                to="/products"
                className="rounded-full bg-[#212121] px-4 py-1.5 text-white shadow-xs transition hover:bg-black"
              >
                Browse All 40 Products
              </Link>
            </div>
          </div>

          {/* Bottom Collab Strip */}
          <div className="z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
            {[
              "OFFICIAL MARVEL",
              "DC COMICS",
              "HARRY POTTER",
              "LOONEY TUNES",
              "PEANUTS",
              "BEWAKOOF HEAVY DUTY®",
            ].map((tag) => (
              <Link
                key={tag}
                to="/products"
                className="rounded-full border border-[#212121]/20 bg-white/85 px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-[#212121] shadow-xs transition hover:bg-white"
              >
                {tag}
              </Link>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // State 2: Dynamic Men / Women Storefront
  const filteredCategories = categories.filter(
    (c) => c.genderScope === activeGender || c.genderScope === "unisex"
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar variant="storefront" />

      {/* Sub-Nav Row: Segmented MEN/WOMEN Pill + Horizontal Category Strip */}
      <div className="border-b border-[#eeeeee] bg-white">
        <div className="container-bwk flex h-14 items-center justify-between gap-6">
          <div className="inline-flex shrink-0 rounded-full bg-[#f5f5f5] p-1">
            {(["men", "women"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setSelectedGender(g);
                  setHeroOffset(0);
                }}
                className={`cursor-pointer rounded-full px-6 py-1.5 text-xs font-bold tracking-wider uppercase transition ${
                  activeGender === g
                    ? "bg-[#fdd835] text-black shadow-xs"
                    : "text-[#616161] hover:text-[#212121]"
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-6 overflow-x-auto text-xs font-semibold tracking-wider text-[#424242]">
            {QUICK_STRIP_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="shrink-0 whitespace-nowrap transition-colors hover:text-black"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSelectedGender(null)}
            className="shrink-0 cursor-pointer text-[11px] font-semibold text-[#757575] hover:text-[#212121] hover:underline"
          >
            Shop For Gate
          </button>
        </div>
      </div>

      {/* 3-Up Hero Banner Carousel */}
      <section className="relative py-4">
        <div className="container-bwk relative">
          <div className="grid grid-cols-3 gap-4">
            {visibleSlides.map((slide) => (
              <Link
                key={slide.id}
                to={slide.to}
                className={`group relative aspect-[4/5] overflow-hidden rounded-[0.75rem] bg-gradient-to-br ${slide.bg} shadow-sm`}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-center text-white">
                  <span className="inline-block rounded bg-[#fdd835] px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-black uppercase">
                    {slide.eyebrow}
                  </span>
                  <h2 className="mt-2 text-2xl font-black tracking-tight uppercase">
                    {slide.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-white/90">
                    {slide.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            aria-label="Previous banners"
            onClick={() =>
              setHeroOffset((o) => (o - 1 + slides.length) % slides.length)
            }
            className="absolute top-1/2 left-8 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#212121] shadow-md transition hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next banners"
            onClick={() => setHeroOffset((o) => (o + 1) % slides.length)}
            className="absolute top-1/2 right-8 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#212121] shadow-md transition hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="mt-3 flex justify-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setHeroOffset(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  heroOffset % slides.length === i
                    ? "w-5 bg-[#212121]"
                    : "w-2 bg-[#bdbdbd]"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Coupon Banner */}
      <CouponBanner />

      {/* BESTSELLERS Shelf */}
      <section className="container-bwk py-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-wide text-[#212121] uppercase">
              BESTSELLERS FOR {activeGender.toUpperCase()}
            </h2>
            <p className="text-xs text-[#757575]">
              Most-loved styles curated from our catalog
            </p>
          </div>
          <Link
            to={`/${activeGender}-clothing?sort=bestseller`}
            className="text-xs font-bold text-[#207bb4] hover:underline"
          >
            Explore All →
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-5">
          {bestsellersLoading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : (bestsellersData?.items ?? []).slice(0, 8).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistedIds.includes(product.id)}
                  onToggleWishlist={(productId) =>
                    toggleWishlistMut.mutate({
                      productId,
                      currentlyWishlisted: wishlistedIds.includes(productId),
                      productSnapshot: product,
                    })
                  }
                  onClick={(p) => navigate(`/products/${p.id}`)}
                />
              ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY Grid */}
      {filteredCategories.length > 0 && (
        <section className="bg-[#fafafa] py-10">
          <div className="container-bwk">
            <h2 className="mb-5 text-center text-lg font-extrabold tracking-wide text-[#212121] uppercase">
              SHOP BY CATEGORY
            </h2>
            <div className="grid grid-cols-4 gap-5">
              {filteredCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group overflow-hidden rounded-[0.75rem] border border-[#e0e0e0] bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#f5f5f5]">
                    {cat.imageUrl && (
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-xs font-bold text-[#212121]">
                      {cat.name}
                    </span>
                    <span className="rounded bg-[#fff9c4] px-2 py-0.5 text-[10px] font-bold text-[#212121]">
                      {cat.productCount}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WINTER STEALS / NEW ARRIVALS */}
      <section className="container-bwk py-10">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-wide text-[#212121] uppercase">
              WINTER STEALS &amp; NEW ARRIVALS
            </h2>
            <p className="text-xs text-[#757575]">
              Fresh drops just landed in {activeGender}&apos;s wear
            </p>
          </div>
          <Link
            to={`/${activeGender}-clothing?sort=new`}
            className="text-xs font-bold text-[#207bb4] hover:underline"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-5">
          {newArrivalsLoading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : (newArrivalsData?.items ?? []).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistedIds.includes(product.id)}
                  onToggleWishlist={(productId) =>
                    toggleWishlistMut.mutate({
                      productId,
                      currentlyWishlisted: wishlistedIds.includes(productId),
                      productSnapshot: product,
                    })
                  }
                  onClick={(p) => navigate(`/products/${p.id}`)}
                />
              ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
