import { ArrowRight, Heart, ShoppingBag, Sparkles, Tag } from "lucide-react";
import { useState } from "react";
import {
  Badge,
  Button,
  ColorSwatches,
  Footer,
  Navbar,
  PriceTag,
  ProductCard,
  RatingStars,
  SizeSelector,
  SkeletonCard,
} from "../components/ui";
import type { ProductCardData, SizeOption } from "../types/catalog";

const SAMPLE_SIZES: SizeOption[] = [
  { label: "S", stockQty: 0, measurements: { chest: 42, length: 29, sleeve: 9.75 } },
  { label: "M", stockQty: 14, measurements: { chest: 44, length: 29.75, sleeve: 10 } },
  { label: "L", stockQty: 19, measurements: { chest: 46, length: 30.5, sleeve: 10.25 } },
  { label: "XL", stockQty: 8, measurements: { chest: 48, length: 31.25, sleeve: 10.5 } },
  { label: "2XL", stockQty: 5, measurements: { chest: 50, length: 32, sleeve: 10.75 } },
];

const SAMPLE_COLORS = [
  { colorName: "White", colorHex: "#F8FAFC" },
  { colorName: "Jet Black", colorHex: "#111827" },
  { colorName: "Pine Green", colorHex: "#166534" },
  { colorName: "Navy Blue", colorHex: "#1E3A8A" },
];

const SAMPLE_PRODUCTS: ProductCardData[] = [
  {
    id: 1,
    slug: "mens-white-into-the-wild-oversized-t-shirt",
    title: "Men's White Into The Wild Graphic Printed Oversized T-shirt",
    brand: "Bewakoof®",
    gender: "men",
    categorySlug: "men-t-shirts",
    categoryName: "Men's T-Shirts",
    fit: "Oversized Fit",
    pattern: "Graphic Print",
    sellingPrice: 699,
    mrp: 1299,
    discountPercent: 46,
    ratingAvg: 4.7,
    ratingCount: 615,
    isBestseller: true,
    offerTag: "Buy 2 for 1199",
    colors: [
      { colorName: "White", colorHex: "#F8FAFC" },
      { colorName: "Jet Black", colorHex: "#111827" },
    ],
    availableSizes: ["M", "L", "XL", "2XL"],
  },
  {
    id: 9,
    slug: "mens-dark-shadow-grey-hoodies",
    title: "Men's Dark Shadow Grey Heavy Duty Hoodie",
    brand: "Bewakoof Heavy Duty® 1.0",
    gender: "men",
    categorySlug: "men-hoodies-sweatshirts",
    categoryName: "Men's Hoodies & Sweatshirts",
    fit: "Oversized Fit",
    pattern: "Solid",
    sellingPrice: 1199,
    mrp: 1899,
    discountPercent: 36,
    ratingAvg: 4.6,
    ratingCount: 459,
    isBestseller: true,
    offerTag: "Buy 2 get 10% off",
    colors: [
      { colorName: "Dark Shadow", colorHex: "#4B5563" },
      { colorName: "Pine Green", colorHex: "#166534" },
      { colorName: "Navy Blue", colorHex: "#1E3A8A" },
    ],
    availableSizes: ["S", "M", "L", "XL"],
  },
  {
    id: 22,
    slug: "womens-beige-sarcasm-boyfriend-t-shirt",
    title: "Women's Beige Sarcasm Typography Boyfriend T-shirt",
    brand: "Bewakoof®",
    gender: "women",
    categorySlug: "women-t-shirts",
    categoryName: "Women's T-Shirts & Tops",
    fit: "Boyfriend Fit",
    pattern: "Typography",
    sellingPrice: 499,
    mrp: 1699,
    discountPercent: 70,
    ratingAvg: 4.5,
    ratingCount: 720,
    isBestseller: false,
    offerTag: "Buy 2 for 999",
    colors: [{ colorName: "Beige", colorHex: "#E7D8C9" }],
    availableSizes: ["S", "M", "L", "XL"],
  },
  {
    id: 38,
    slug: "mens-rippers-classico-blue-suede-sneakers",
    title: "Men's Rippers Classico Blue Suede Leather Sneakers",
    brand: "Bewakoof®",
    gender: "men",
    categorySlug: "accessories",
    categoryName: "Accessories & Footwear",
    fit: "Low-Top",
    pattern: "Color Block",
    sellingPrice: 2599,
    mrp: 6999,
    discountPercent: 62,
    ratingAvg: 4.6,
    ratingCount: 465,
    isBestseller: true,
    offerTag: "Buy 2 get 10% off",
    colors: [
      { colorName: "Navy Blue", colorHex: "#1E3A8A" },
      { colorName: "Brown", colorHex: "#78350F" },
      { colorName: "Olive", colorHex: "#3F6212" },
      { colorName: "Beige", colorHex: "#E7D8C9" },
    ],
    availableSizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
  },
];

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[0.75rem] border border-[#e0e0e0] bg-white p-6">
      <div className="mb-5 border-b border-[#eeeeee] pb-3">
        <h2 className="text-lg font-bold text-[#212121]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-[#757575]">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function DevUiPage() {
  const [selectedSize, setSelectedSize] = useState<string | null>("M");
  const [selectedColor, setSelectedColor] = useState<string>("White");
  const [wishlistedIds, setWishlistedIds] = useState<number[]>([1]);
  const [addedToBag, setAddedToBag] = useState(false);

  const toggleWishlist = (id: number) => {
    setWishlistedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Live Storefront Navbar with Hover Mega-Menus */}
      <Navbar
        variant="storefront"
        cartCount={addedToBag ? 2 : 1}
        wishlistCount={wishlistedIds.length}
        onSearchSubmit={(q) => alert(`Search submitted: ${q}`)}
      />

      <main className="container-bwk space-y-8 py-10">
        {/* Page Header */}
        <div className="flex items-center justify-between rounded-[0.75rem] border border-[#e0e0e0] bg-white px-6 py-5">
          <div>
            <span className="inline-block rounded bg-[#fdd835] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-black uppercase">
              /dev/ui · Desktop Showcase (1280px–1440px)
            </span>
            <h1 className="mt-2 text-2xl font-bold text-[#212121]">
              Bewakoof Rebuilt — Design System &amp; Component Library
            </h1>
            <p className="mt-1 text-xs text-[#757575]">
              Hover <strong>MEN</strong>, <strong>WOMEN</strong>, or <strong>ACCESSORIES</strong> in the top Navbar to inspect mega-menu dropdowns.
            </p>
          </div>
          <div className="flex gap-2">
            {["#fdd835", "#000000", "#00c853", "#212121", "#757575", "#f5f5f5"].map((hex) => (
              <div key={hex} className="flex flex-col items-center gap-1">
                <span
                  className="h-8 w-8 rounded-md border border-[#e0e0e0]"
                  style={{ backgroundColor: hex }}
                />
                <span className="text-[10px] font-mono text-[#757575]">{hex}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Navbar Variants */}
        <Section
          title="Navbar Variants"
          subtitle="Storefront (shown sticky at top), Auth (links only), and Checkout (logo only)"
        >
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#757575]">Auth Header</p>
              <div className="overflow-hidden rounded-lg border border-[#e0e0e0]">
                <Navbar variant="auth" />
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#757575]">Checkout Header</p>
              <div className="overflow-hidden rounded-lg border border-[#e0e0e0]">
                <Navbar variant="checkout" />
              </div>
            </div>
          </div>
        </Section>

        {/* Buttons */}
        <Section
          title="Button"
          subtitle="Variants: primary (#fdd835), secondary (#000000), success (#00c853), outline, ghost"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary" size="lg" leftIcon={<ShoppingBag className="h-4 w-4" />}>
              ADD TO BAG
            </Button>
            <Button variant="success" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              GO TO BAG
            </Button>
            <Button variant="secondary" size="md">
              PROCEED
            </Button>
            <Button variant="outline" size="md" leftIcon={<Heart className="h-4 w-4" />}>
              Wishlist
            </Button>
            <Button variant="ghost" size="sm">
              Clear All
            </Button>
            <Button variant="primary" size="md" loading>
              Adding...
            </Button>
            <Button variant="primary" size="md" disabled>
              Disabled
            </Button>
            <Button
              variant={addedToBag ? "success" : "primary"}
              size="md"
              onClick={() => setAddedToBag((v) => !v)}
            >
              {addedToBag ? "Added! (Click to reset)" : "Interactive Add Toggle"}
            </Button>
          </div>
        </Section>

        {/* Badges, PriceTag, RatingStars */}
        <div className="grid grid-cols-3 gap-6">
          <Section title="Badge" subtitle="Fit, Bestseller, Offer, Promo, Fabric, Discount">
            <div className="flex flex-wrap gap-2.5">
              <Badge variant="fit">OVERSIZED FIT</Badge>
              <Badge variant="fit">BOXY FIT</Badge>
              <Badge variant="bestseller">Bestseller</Badge>
              <Badge variant="offer" icon={<Tag className="h-3 w-3" />}>
                Buy 2 get 10% off
              </Badge>
              <Badge variant="promo" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Get it for as low as ₹600
              </Badge>
              <Badge variant="fabric">Premium Dense Fabric</Badge>
              <Badge variant="discount">46% OFF</Badge>
            </div>
          </Section>

          <Section title="PriceTag" subtitle="Sizes: sm (card), md (cart), lg (PDP)">
            <div className="space-y-4">
              <PriceTag sellingPrice={699} mrp={1299} discountPercent={46} size="sm" />
              <PriceTag sellingPrice={1199} mrp={1899} discountPercent={36} size="md" />
              <PriceTag
                sellingPrice={2599}
                mrp={6999}
                discountPercent={62}
                size="lg"
                showTaxNote
              />
            </div>
          </Section>

          <Section title="RatingStars" subtitle="Variants: pill (card), pdp, inline">
            <div className="space-y-4">
              <div>
                <RatingStars rating={4.7} variant="pill" />
              </div>
              <div>
                <RatingStars rating={4.7} reviewCount={615} variant="pdp" />
              </div>
              <div>
                <RatingStars rating={4.6} reviewCount={459} variant="inline" />
              </div>
            </div>
          </Section>
        </div>

        {/* SizeSelector & ColorSwatches */}
        <div className="grid grid-cols-2 gap-6">
          <Section
            title="SizeSelector"
            subtitle="Interactive size chips (S is out of stock), live garment measurements, Size guide trigger"
          >
            <SizeSelector
              sizes={SAMPLE_SIZES}
              selectedSize={selectedSize}
              onSelect={setSelectedSize}
              onOpenSizeGuide={() => alert("Opens Size Guide modal (?bottomsheet=sizechart)")}
            />
          </Section>

          <Section
            title="ColorSwatches"
            subtitle="Card dots (+N overflow) and PDP color tiles with active check"
          >
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-xs font-semibold text-[#757575]">Card Dots Variant</p>
                <ColorSwatches colors={SAMPLE_COLORS} variant="dots" />
              </div>
              <ColorSwatches
                colors={SAMPLE_COLORS}
                activeColor={selectedColor}
                variant="tiles"
                onSelect={setSelectedColor}
              />
            </div>
          </Section>
        </div>

        {/* ProductCard & SkeletonCard */}
        <Section
          title="ProductCard & SkeletonCard"
          subtitle="4-column desktop grid showcasing ProductCard variants + SkeletonCard loading placeholder"
        >
          <div className="grid grid-cols-4 gap-5">
            {SAMPLE_PRODUCTS.slice(0, 3).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistedIds.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onClick={(p) => alert(`Navigate to /p/${p.slug}`)}
              />
            ))}
            <SkeletonCard />
          </div>
        </Section>
      </main>

      <Footer onSubscribe={(email) => alert(`Newsletter subscribed: ${email}`)} />
    </div>
  );
}
