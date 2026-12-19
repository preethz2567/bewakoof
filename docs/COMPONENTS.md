# Reusable Component Inventory

Proposed React + TypeScript component contracts derived from Bewakoof.com's observed DOM structure, screenshots, and 476 `data-testid` markers.

---

## 1. Layout & Navigation

### `TopUtilityBar`
Left links (`Offers`, `Fanbook`, `Download App`, `Find a store near me`), right links (`Contact Us`, `Track Order`).
- **Props:** `{ className?: string }`
- **Visibility:** Shown on `/`, Offers; hidden on PLPs/PDPs/Cart/Login.

### `SiteHeader`
Sticky main navigation bar.
- **Props:**
  ```ts
  interface SiteHeaderProps {
    variant: "storefront" | "auth" | "checkout";
    cartCount: number;
    wishlistCount?: number;
    user?: { name?: string; phone?: string } | null;
    searchQuery?: string;
    onSearchSubmit?: (query: string) => void;
  }
  ```
- **Variants:**
  - `storefront`: Logo, `MEN` / `WOMEN` / `ACCESSORIES`, rounded search bar, `LOGIN`/User menu, Wishlist icon, Bag icon + yellow badge.
  - `auth`: Logo + `MEN` / `WOMEN` / `ACCESSORIES` only.
  - `checkout`: Logo only (centered/left, distraction-free).

### `AnnouncementStrip`
- **Props:**
  ```ts
  interface AnnouncementStripProps {
    variant: "social-proof" | "shipping" | "custom";
    messages: { icon?: React.ReactNode; text: string }[];
    autoRotateMs?: number;
  }
  ```
- **Variants:** Cream social-proof rotating bar (`/`), blue free-shipping bar (PLPs).

### `GenderTogglePill`
Segmented `MEN` / `WOMEN` switcher driving dynamic homepage state.
- **Props:** `{ value: "men" | "women"; onChange: (gender: "men" | "women") => void }`

### `CategoryQuickStrip`
Horizontal scrollable strip of quick-filter/collection links next to `GenderTogglePill`.
- **Props:** `{ items: { label: string; to: string }[] }`

### `Breadcrumbs`
- **Props:** `{ items: { label: string; to?: string }[] }`

### `GlobalFooter`
Dark `#212121` 4-column footer (`CUSTOMER SERVICE`, `COMPANY`, `CONNECT WITH US`, `KEEP UP TO DATE` newsletter), trust strip, app badges, payment icons, SEO category directory.
- **Props:** `{ onSubscribe?: (email: string) => Promise<void> }`

---

## 2. Merchandising & Listing

### `HeroBannerCarousel`
3-up desktop / 1-up mobile swipeable carousel with dot pagination & optional autoplay.
- **Props:**
  ```ts
  interface HeroBannerCarouselProps {
    slides: {
      id: string;
      imageUrl: string;
      alt: string;
      headline?: string;
      subheadline?: string;
      badge?: string;
      to: string;
    }[];
    autoplayMs?: number;
  }
  ```

### `ProductCarousel`
Horizontal scrollable product shelf (`BESTSELLERS`, `WINTER STEALS`, `Similar Products`).
- **Props:** `{ title: string; products: ProductSummary[]; viewMoreTo?: string; onToggleWishlist: (productId: string) => void }`

### `ProductCard`
Core card reused across carousels, PLPs, search results, and wishlist.
- **Props:**
  ```ts
  interface ProductCardProps {
    product: ProductSummary;
    isWishlisted?: boolean;
    onToggleWishlist?: (productId: string) => void;
    variant?: "plp" | "carousel" | "wishlist";
    onMoveToBag?: (productId: string) => void; // wishlist variant
  }
  ```
- **Anatomy:** `4:5` image container → top-left fit badge (`OVERSIZED FIT`, `BOXY FIT`, etc.) → bottom-left rating pill (`★ 4.6`) → bottom-right color swatch dots (`+N`) → brand + heart button → truncated 1-line title → selling price + strikethrough MRP + green `% OFF` → optional `Bestseller` / offer tag (`Buy 2 get 10% off`).

### `FilterPanel` / `MobileFilterDrawer`
Collapsible multi-facet filter accordions (`Gender`, `Category`, `Sizes`, `Brand`, `Color`, `Pattern`, `Fit`, `Price`, `Collaboration`, `Offers`, `Discount`, `Ratings`).
- **Props:**
  ```ts
  interface FilterPanelProps {
    facets: FilterFacet[];
    selected: Record<string, string[]>;
    priceRange?: { min?: number; max?: number };
    showCounts?: boolean; // true on category PLP, false on search
    onToggle: (facetKey: string, value: string) => void;
    onPriceChange?: (min?: number, max?: number) => void;
    onClearAll: () => void;
    mode?: "sidebar" | "drawer";
  }
  ```

### `SortControl`
5-option sort selector (`Popularity`, `Bestseller`, `New Arrival`, `Price : High to Low`, `Price : Low to High`).
- **Props:**
  ```ts
  type SortKey = "popular" | "bestseller" | "new" | "price_desc" | "price_asc";
  interface SortControlProps {
    value: SortKey;
    onChange: (next: SortKey) => void;
    mode?: "dropdown" | "drawer";
  }
  ```

---

## 3. Product Detail (PDP)

### `ProductGallery`
Vertical thumbnail rail + main swipeable viewport + next/prev circular arrows.
- **Props:** `{ images: { url: string; alt: string }[]; fitBadge?: string; initialIndex?: number }`

### `ColorSwatchSelector`
Photo-thumbnail variant switcher with checkmark overlay on active swatch.
- **Props:**
  ```ts
  interface ColorSwatchSelectorProps {
    label: string; // e.g. "Blue"
    variants: { id: string; colorName: string; swatchImageUrl: string; slug: string; inStock: boolean }[];
    activeVariantId: string;
    onSelect: (variantId: string) => void;
  }
  ```

### `SizeSelector`
Rounded-square size buttons (`S`–`3XL` or `UK 6`–`UK 11`), live garment measurements string under selected size, and `Size guide >` trigger.
- **Props:**
  ```ts
  interface SizeSelectorProps {
    sizes: { label: string; stock: number; measurements?: { chest?: number; length?: number; sleeve?: number } }[];
    selectedSize: string | null;
    onSelect: (size: string) => void;
    onOpenSizeGuide?: () => void;
    fitNote?: string;
  }
  ```

### `SizeGuideModal`
Centered modal on desktop / bottomsheet on mobile synced to `?bottomsheet=sizechart`.
- **Props:**
  ```ts
  interface SizeGuideModalProps {
    open: boolean;
    onClose: () => void;
    product: ProductSummary;
    sizeChart: SizeChartRow[];
    fitDescription: string;
    selectedSize: string | null;
    onConfirmAddToBag: (size: string) => void;
  }
  ```
- **Internal State:** Active tab (`chart` | `measure` | `fit`), unit toggle (`in` | `cm`), radio-selected row.

### `OfferTicketCard`
Ticket-cutout dashed border coupon/combo offer card (`SWAGAT`, `Buy 2 for 1199`).
- **Props:**
  ```ts
  interface OfferTicketCardProps {
    type: "coupon" | "combo";
    title: string;
    description: string;
    savingsText?: string;
    code?: string;
    actionLabel: string; // "Copy code" | "View All Items"
    onAction: () => void;
  }
  ```

### `PincodeChecker`
- **Props:** `{ pincode?: string; onCheck: (pincode: string) => Promise<ServiceabilityResult>; variant?: "pdp" | "cart" }`

### `AddToBagBar`
Switches between pre-add yellow `ADD TO BAG` and post-add purple offer ribbon + green `GO TO BAG →`, alongside Wishlist square button.
- **Props:** `{ added: boolean; disabled?: boolean; promoBanner?: { left: string; code: string }; isWishlisted: boolean; onAdd: () => void; onGoToBag: () => void; onToggleWishlist: () => void }`

### `TrustBadgeStrip`
3-icon horizontal strip (`Quality Assurance`, `100% Secure Payment`, `Easy Returns & Refunds`).
- **Props:** `{ items?: { icon: string; label: string }[]; showLearnMore?: boolean }`

---

## 4. Cart & Shared Primitives

### `CartItemCard`
- **Props:**
  ```ts
  interface CartItemCardProps {
    item: CartItemDTO;
    onChangeSize: (itemId: string, size: string) => void;
    onChangeQty: (itemId: string, qty: number) => void;
    onRemove: (itemId: string) => void;
  }
  ```

### `ComboOfferGroup`
Blue-bordered wrapper grouping items eligible for a bundle deal with progress text (`Add 1 more item to unlock Buy 2 for ₹1199`) and `Add Item` button.
- **Props:** `{ offerTitle: string; subtitle: string; unlocked: boolean; onAddMore?: () => void; children: React.ReactNode }`

### `PriceSummaryCard`
Collapsible breakdown (`Total MRP`, `Bag Discount`, `Coupon Discount`, `Delivery Fee`, `Total`) + yellow `PROCEED` CTA.
- **Props:** `{ summary: CartSummaryDTO; defaultExpanded?: boolean; onProceed: () => void; isSubmitting?: boolean }`

### `Accordion`
Reused on PDP details, PLP FAQs, and Contact Us FAQs.
- **Props:** `{ items: { id: string; title: string; content: React.ReactNode }[]; defaultOpenIds?: string[]; allowMultiple?: boolean }`

### `RatingPill`
- **Props:** `{ rating: number; reviewCount?: number; variant?: "card" | "pdp" }`

### `ToastNotification`
- **Props:** `{ message: string; variant: "success" | "info" | "error"; onClose: () => void }`
