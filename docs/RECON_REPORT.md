# Bewakoof.com Reconnaissance Report & Implementation Plan

**Project:** Reverse.Rebuilt.101 Hackathon  
**Reference Site:** `https://www.bewakoof.com/`  
**Inspection Date:** 2026-12-19  
**Tooling:** Connected REA MCP server (`rea` `7.2.0` / `Chromium@159.0.8154.59`, `1280×720`, disposable launch profile).  
**Evidence Bundles:**
- `bundle_final.json` (22 records, 11 scenarios)
- `bundle_bodies.json` (24 records, includes response-body capture attempt)

---

## 1. Priority Coverage Summary

| Priority | Area | Status | Notes |
| :---: | :--- | :--- | :--- |
| 1 | **Home** (`/` splash + dynamic Men/Women storefront) | Covered | Both states, hero carousel, category strip, carousels, footer |
| 2 | **Listing** (`/men-clothing`, `/women-clothing`, `/accessories`, `/search?q=...`) | Covered | Product cards, 13-facet sidebar, 5 sort modes, count & breadcrumb |
| 3 | **Product Detail** (`/p/<slug>`, 3 products + Size Guide) | Covered | Gallery, swatches, sizes, live garment dims, coupons, pincode, post-add state |
| 4 | **Cart** (`/cart`) | Covered | Added guest item (`Size: M`), free-delivery bar, combo wrapper, inline size/qty, summary |
| 5 | **Login / Wishlist / Orders / Profile** | Partial | `/login?src=...` covered; `/wishlist`, `/orders`, `/myaccount` redirect to login when signed out (**authenticated views not covered**) |
| Bonus | Offers, Contact Us/FAQ, Fanbook, Custom 404 | Covered | Captured in earlier pass |

### Explicitly "Not Covered"
- Authenticated `/wishlist`, `/orders`, `/orders?status=returned`, and `/myaccount` screens (require credentials; no real credentials used).
- GoKwik checkout modal, address form, and payment screens (no real purchases allowed).
- Header search autocomplete popover on focus/typing (fill + Enter stayed on `/`; `/search?q=oversized` was inspected directly).
- Hover mega-menu dropdowns for `MEN` / `WOMEN` / `ACCESSORIES` nav links.
- Dedicated mobile viewport screenshots (`390×844`) — mobile layouts noted from DOM (`mobile-header`, `filter-mobile-layout`, `?bottomsheet=sizechart`).
- Full scroll-to-bottom screenshots of below-the-fold sections (captured via DOM/accessibility trees instead).

---

## 2. Pages & Sections in Exact Top-to-Bottom Order

### A. Root Landing / Gender Gate (`/`)
1. Top Utility Bar (`Offers`, `Fanbook`, `Download App`, `Find a store near me` | `Contact Us`, `Track Order`)
2. Primary Sticky Header (`bewakoof®`, `MEN`, `WOMEN`, `ACCESSORIES`, `Search by products`, `|`, `LOGIN`, Wishlist, Bag, ABFRL badge)
3. Rotating Announcement Strip (`10 Crores+ Products Sold` / `2 Crores+ Customers Bought`)
4. Full-Viewport Yellow Diagonal-Grid Hero (`SHOP FOR`, Men & Women portrait cards with `MEN` / `WOMEN` buttons, collab characters along bottom edge, ABFRL badge top-right)

### B. Dynamic Storefront (`/` after clicking `MEN` or `WOMEN`)
*(URL remains `/`; client-side state swap)*
1. Top Utility Bar + Primary Sticky Header
2. Sub-Nav Row: Segmented `MEN` / `WOMEN` pill toggle + horizontal category strip (`CLEARANCE`, `ACCESSORIES`, `CUSTOMIZATION`, `PLUS SIZE`, `PARTY ANIMAL`, `SNEAKERS`, `OFFICIAL MERCH`, `BEWAKOOF AIR`, `HEAVY DUTY`, `BESTSELLERS`)
3. 3-Up Hero Banner Carousel (Swiper with pagination dots, autoplay)
4. `BESTSELLERS` Horizontal Product Carousel (product cards with fit badge, rating, wishlist, price/MRP/discount)
5. `WINTER STEALS` / Editorial Campaign Banners & Grids (`Savings Corner`, `Fit Check`, `Shop by Category`, `Trending Categories`, `Denims`, `The Pants Edit`, `Accessories`)
6. Global Dark Footer (4 columns: Customer Service, Company, Connect With Us, Newsletter; Trust Strip; App Download; Secure Payment icons; SEO Category Link Directory)

### C. Product Listing & Search (`/men-clothing`, `/women-clothing`, `/accessories`, `/search?q=<term>`)
1. Primary Sticky Header *(top utility strip hidden)*
2. Free Shipping Announcement Bar (`FREE SHIPPING on all orders above ₹999` — *category PLPs only; omitted on `/search?q=...`*)
3. Breadcrumb (`Home > Men Clothing`) — *category PLPs only*
4. Title Row: Heading + count (`Clothes for Men 1619 Products`) + `Sort by : Popularity` button
5. 2-Column Body:
   - Left Sidebar: `Filters` header + `Clear All` + 13 accordion groups (`Gender`, `Category`, `Sizes`, `Brand`, `Color`, `Pattern`, `Fit`, `Price`, `Collaboration`, `Offers`, `Discount`, `Ratings`, `More Filters`)
   - Right Grid: 3-column `ProductCard` grid with infinite scroll (`plp-infinite-loading`)
6. Category Description & FAQ Accordions *(DOM only, below grid)*
7. Global Dark Footer

### D. Product Detail Page (`/p/<slug>`)
1. Primary Sticky Header *(top utility strip hidden)*
2. Breadcrumb (`Home > Topwear > T Shirts > Product Title`)
3. 2-Column Hero:
   - Left (~58%): Vertical thumbnail rail (active border + bottom chevron) + main rounded image viewer (fit badge top-left, next arrow right; up to 10 slides)
   - Right (~42%): Brand link → Title → Price / MRP / Discount / Tax note + Rating pill → Purple `Get it for as low as ₹X` chip → Fabric pill → Colour thumbnail swatches *(if multi-variant)* → `Select Size` + `Size guide >` + size buttons (`S`–`3XL` or `UK 6`–`UK 11`) + live garment dims line (after selection) → `ADD TO BAG` (`#fdd835`) / post-add `GO TO BAG →` (`#00c853`) + Wishlist button → `Save extra with these offers` ticket cards → `Enter Pincode` checker → `Key Highlights` grid → Accordions (`Product Description`, `Manufacture, Care and Fit`, `15 Days Returns & Exchange`) → Trust strip (`Quality Assurance`, `100% Secure Payment`, `Easy returns & refunds`)
4. Below-the-fold sections (observed via API): Reviews & Rating Aggregations, Similar Products carousel, Recommendation / FBT list
5. Global Dark Footer

### E. Size Guide Modal (`/p/<slug>?bottomsheet=sizechart`)
1. Product Summary Header (thumbnail, price, MRP, discount, brand, title, rating)
2. 3 Tabs: `Size Chart` | `How to measure` | `Fit Guide`
3. Fit description + `Inches` / `Cms` toggle
4. Radio-selectable measurement table (`Size`, `Chest`, `Front Length`, `Sleeve Length`)
5. Sticky bottom `ADD TO BAG` button (disabled until radio selected)

### F. Cart / My Bag (`/cart`)
1. Minimal Logo-Only Header (`bewakoof®` → `/`)
2. Heading: `My Bag (1 Item)`
3. 2-Column Body:
   - Left (~62%): Free-delivery progress bar (`Shop for ₹300 more to get free delivery`) + Combo Offer group wrapper (`Buy 2 for 1199`, `Add Item`) containing `CartItemCard` (thumbnail, brand, title, `Ships in 1-2 days`, remove `×`, `Size : M ⌄`, `Qty : 1 ⌄`, price/MRP/savings)
   - Right (~38%): Pincode estimate bar + `Best offer for you` card (`SWAGAT`, `Add Item`, `Apply More Coupons/Gift Cards >`) + Collapsible `Price Summary` (`Total ₹729`, MRP, discount, delivery fee) + `PROCEED` button + 3-icon Trust Strip

### G. Login / Signup (`/login?src=<returnPath>`)
1. Auth Header (Logo + `MEN`, `WOMEN`, `ACCESSORIES` only)
2. 50/50 Split Screen: Left dark editorial graphic (`bewakoof` yellow box + `ALL EYES ON YOU`); Right form (`Login / Signup`, `+91` mobile input, `CONTINUE` button, `OR`, `Google` & `Facebook` buttons, `T&C` / `Privacy Policy`)

### H. Bonus Pages Captured
- **Offers** (`/campaign/delights-coupons-discounts-offers-sale`): Title + stacked coupon banner cards (`CARGOS100`, `DENIM100`).
- **Contact Us** (`/contact-us?pageId=...`): Help hero, `WhatsApp Us` & `Smart Assistant` cards, FAQ search, vertical category tabs, FAQ accordions.
- **Fanbook** (`/fanbook-testimonial-reviews`): Yellow `Bewakoof® Squad` Polaroid hero, `"Your Own Runway"` section, UGC gallery.
- **Custom 404** (`/search/oversized`): UFO abducting yellow tee forming `404`, `"Oh SNAP !"`.

---

## 3. Key Interactions Verified

1. **Gender Gate Selection:** Clicking `MEN` / `WOMEN` on `/` swaps to the dynamic storefront without changing URL; segmented pill toggles Men ↔ Women feeds.
2. **PLP Sorting:** `Sort by` opens 5 options (`Popularity`, `Bestseller`, `New Arrival`, `Price : High to Low`, `Price : Low to High`).
3. **PDP Size Selection:** Clicking `[data-testid="size-M"]` highlights button `#fdd835` and shows garment measurements (`Chest: 44 | Front Length: 29.75 | Sleeve Length: 10`).
4. **PDP Size Guide:** Clicking `[data-testid="size-guide-button"]` appends `?bottomsheet=sizechart` and opens the tabbed modal.
5. **Add to Bag:** Clicking `add to bag` triggers `POST cart-prod.bewakoof.com/cart/item/add` (201), updates header bag badge to `1`, shows purple promo ribbon (`USE SWAGAT`), and switches CTA to green `GO TO BAG →`.
6. **Cart Navigation:** Clicking `Go to bag` navigates to `/cart` with minimal checkout header.
7. **Auth Redirects:** Visiting `/wishlist`, `/orders`, or `/myaccount` unauthenticated redirects to `/login?src=<encodedPath>`.

---

## 4. Captured Screenshots List

All screenshots are stored locally in the conversation scratch directory (NOT hotlinked or committed into the app):

| Label | URL | Path |
| :--- | :--- | :--- |
| Root Gender Gate | `/` | `.../scratch/out1/r0_s1_settle.png` |
| Men Dynamic Homepage | `/` (Men state) | `.../scratch/out3/s3_men_storefront.png` |
| Women Dynamic Homepage | `/` (Women state) | `.../scratch/out3/s5_women_storefront.png` |
| Men Clothing PLP | `/men-clothing` | `.../scratch/out2/r0_s1_men_settled.png` |
| Women Clothing PLP | `/women-clothing` | `.../scratch/out2/r0_s3_women_settled.png` |
| Accessories PLP | `/accessories` | `.../scratch/out2/r0_s5_accessories_settled.png` |
| Search Results PLP | `/search?q=oversized` | `.../scratch/master/search_q_oversized.png` |
| PDP 1 (Oversized Tee) | `/p/mens-white-better-better-...` | `.../scratch/out4/s1_pdp1_loaded.png` |
| PDP 2 (Heavy Duty Hoodie) | `/p/mens-dark-shadow-grey-hoodies` | `.../scratch/out4/s3_pdp2_loaded.png` |
| PDP 3 (Suede Sneakers) | `/p/mens-rippers-classico-...` | `.../scratch/out4/s5_pdp3_loaded.png` |
| PDP Post-Add State | `/p/...` (Size M added) | `.../scratch/master/pdp_added_to_bag.png` |
| Size Guide Modal | `/p/...?bottomsheet=sizechart` | `.../scratch/master/size_guide_modal.png` |
| Cart / My Bag | `/cart` | `.../scratch/master/cart.png` |
| Login / Signup | `/login?src=/` | `.../scratch/master/login.png` |
| Offers | `/campaign/delights-coupons-...` | `.../scratch/master/offers.png` |
| Contact Us / FAQ | `/contact-us?pageId=...` | `.../scratch/master/contact.png` |
| Fanbook | `/fanbook-testimonial-reviews` | `.../scratch/master/fanbook.png` |
| Custom 404 | `/search/oversized` | `.../scratch/master/search_oversized.png` |

*(Base scratch directory: `C:\Users\admin\.gemini\antigravity\brain\4103272f-4055-438d-b6c3-019c19bbed5d\scratch\`)*

---

## 5. Image & Asset Strategy (No Hotlinking / No Bulk Downloads)

Do **not** hotlink `images.bewakoof.com` or download copyrighted brand/collab imagery. Use local assets in `frontend/public/assets/` or generated/royalty-free placeholder images matching these exact types & ratios:

| Asset Type | Recommended Aspect Ratio | Qty Needed for Demo | Notes |
| :--- | :---: | :---: | :--- |
| Brand wordmark SVG (dark + yellow) | ~5:1 | 2 | Original hackathon-safe wordmark inspired by bold geometric style |
| Gender-select hero background | 16:9 | 1 | Yellow diagonal grid CSS pattern (`linear-gradient` / SVG, zero image weight!) |
| Gender-select model cards (Men/Women) | 3:4 | 2 | Local/placeholder editorial portraits |
| Homepage Hero Banners | 1:1 to 4:3 | 6 (3 Men, 3 Women) | CSS/gradient typography banners + local model crops |
| Category Tiles | 4:5 or 1:1 | 8–10 | Minimal studio apparel shots or styled SVG cards |
| Product Photos (`ProductCard` & `PDP`) | 4:5 | 2–3 per product (local set of ~20–30 reused/tinted across variants) | Front, back/alternate angle, optional size-chart graphic |
| UI Icons | 1:1 (SVG) | ~20 | Use `lucide-react` (zero custom downloads) |
| Payment & Trust Badges | 16:9 / 1:1 | 6 | Inline SVG badges |
| Empty-state / 404 / Support Illustrations | 4:3 | 3 | Lightweight inline SVGs (paper plane, UFO 404, empty bag) |

---

## 6. Prioritized Implementation Plan

### Target Stack
- **Frontend:** React + Vite + TypeScript + Tailwind CSS + React Router + TanStack Query (`lucide-react` for icons)
- **Backend:** FastAPI + SQLAlchemy 2.x + Alembic + Pydantic v2
- **Database:** PostgreSQL
- **Local Dev:** Docker Compose (`db`, `api`, `web`)
- **Deploy:** Vercel (Frontend) + Railway or Render (FastAPI + PostgreSQL)

### Priority Legend
- **[MUST-HAVE]** — Core vertical slice required for a strong working demo.
- **[SHOULD-HAVE]** — High-value polish if core slice finishes on time.
- **[CUT-IF-LATE]** — Nice-to-have secondary pages/features to drop cleanly if tight on time.

### Execution Order (Always Keep a Working Demo!)

#### Milestone 1 — Scaffold, DB & Vertical Slice (`Backend + Frontend Booting`) **[MUST-HAVE]**
1. Monorepo structure: `backend/`, `frontend/`, `docker-compose.yml`.
2. PostgreSQL schema (see `docs/DATA_MODEL.md`) + initial Alembic migration + idempotent seed script (~40–60 products across Men, Women, Accessories, Footwear with variants, sizes, categories, offers, and reviews).
3. FastAPI core REST endpoints:
   - `GET /api/health`
   - `GET /api/home?gender=men|women` (banners, category strip, featured carousels)
   - `GET /api/products` (**server-side filtering**: `gender`, `category`, `brand`, `size`, `color`, `fit`, `pattern`, `min_price`, `max_price`, `min_rating`, `min_discount`, `q`, `offer`; **server-side sorting**: `popular`, `bestseller`, `new`, `price_asc`, `price_desc`; **server-side pagination**: `page`, `limit`, plus facet counts!)
   - `GET /api/products/{slug}` (full PDP payload: images, variants, sizes, garment dims, highlights, applicable offers, review summary, similar products)
4. React + Vite + Tailwind configured with exact tokens from `docs/DESIGN_TOKENS.md` + `Montserrat` font + React Router + TanStack Query provider.
5. **Demo Checkpoint #1:** App runs in Docker Compose, API docs at `/docs`, live products render from PostgreSQL.

#### Milestone 2 — Header, Homepage & Listing/Search Flow **[MUST-HAVE]**
1. `TopUtilityBar`, `SiteHeader` (3 variants: `storefront`, `auth`, `checkout`, live bag count badge, search bar navigating to `/search?q=...`), `AnnouncementStrip`, `GlobalFooter`.
2. `/` Two-state Homepage: yellow diagonal-grid `SHOP FOR` gate → `MEN`/`WOMEN` dynamic storefront with `GenderTogglePill`, `CategoryQuickStrip`, 3-up `HeroBannerCarousel`, `BESTSELLERS` & `WINTER STEALS` carousels.
3. Reusable Listing page for `/men-clothing`, `/women-clothing`, `/accessories`, `/category/:slug`, and `/search?q=...`:
   - `FilterSidebar` (desktop) + `MobileFilterDrawer` powered by server facet counts
   - `SortControl` (5 modes) synced to URL query params
   - `ProductCard` with fit badge, rating pill, color swatch dots, wishlist toggle, price/MRP/discount, offer strip
   - Server-side pagination / "Load More"
4. **Demo Checkpoint #2:** End-to-end browse → filter → sort → search works against PostgreSQL.

#### Milestone 3 — Product Detail Page & Add to Bag **[MUST-HAVE]**
1. `/p/:slug`: `ProductGallery` (vertical thumbnails + main viewer), `ColorSwatchSelector` (live variant switch), `SizeSelector` (with live garment dimensions), `ADD TO BAG` (`#fdd835`) → post-add `GO TO BAG →` (`#00c853`) + promo ribbon.
2. `OfferTicketCard` with one-click copy + toast, `Key Highlights` grid, product/care/returns accordions, similar products carousel.
3. Cart backend endpoints (`GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/{id}`, `DELETE /api/cart/items/{id}`, `POST /api/cart/apply-coupon`, `GET /api/offers`) keyed by session/cart token (and merged on login).
4. **Demo Checkpoint #3:** Pick color/size → Add to Bag persists in PostgreSQL → badge updates across refreshes.

#### Milestone 4 — Cart Page, Auth (Demo OTP) & Wishlist **[MUST-HAVE / SHOULD-HAVE]**
1. `/cart` **[MUST-HAVE]**: Minimal header, free-delivery progress bar (₹999 threshold), combo offer grouping, `CartItemCard` (inline `Size` & `Qty` dropdowns + remove), coupon drawer (`SWAGAT`, `CARGOS100`, `DENIM100`, `BUY2`), collapsible `PriceSummaryCard`, simulated order placement confirmation (no real payment).
2. `SizeGuideModal` (`?bottomsheet=sizechart`, 3 tabs + `Inches`/`Cms` toggle + radio size picker) **[SHOULD-HAVE]**.
3. `PincodeChecker` (`GET /api/serviceability?pincode=...` mock Indian pincode rules) **[SHOULD-HAVE]**.
4. Demo Auth + Wishlist + Profile/Orders:
   - `POST /api/auth/request-otp` / `POST /api/auth/verify-otp` (demo OTP `123456`, JWT in cookie/Bearer) + `GET /api/auth/me` **[SHOULD-HAVE]**
   - `GET/POST/DELETE /api/wishlist` + `/wishlist` page (redirects to `/login?src=/wishlist` when logged out) **[SHOULD-HAVE]**
   - `/orders` (order history created from simulated checkout + status timeline) & `/myaccount` (profile editor + saved addresses) **[SHOULD-HAVE]**

#### Milestone 5 — Secondary Pages **[CUT-IF-LATE]**
- `/campaign/delights-coupons-discounts-offers-sale` (Offers) **[CUT-IF-LATE]**
- `/contact-us` (Help Center / FAQ search & tabs) **[CUT-IF-LATE]**
- `/fanbook-testimonial-reviews` (UGC showcase) **[CUT-IF-LATE]**
- Custom UFO `404` page (`*` route) **[SHOULD-HAVE — tiny, fast win]**
- Reviews submission & photo filter on PDP **[CUT-IF-LATE]**

#### Milestone 6 — One Unique Feature + Final Polish & Deployment **[MUST-HAVE TIME BOX]**
- **Unique Feature (pick 1, time-box ~45 min):**
  - *Recommended:* **"Smart Combo & Best-Price Optimizer"** — automatically finds the cheapest valid combo/coupon mix in the cart and suggests the single lowest-price filler item needed to unlock free shipping (₹999) or `Buy 2 for ₹1199` / `SWAGAT` (₹200 off ≥ ₹1,499), rendered as a live savings meter bar inside `/cart` and PDP. *(Alternative: "Fit & Size Recommender" quick height/weight/preferred-fit calculator inside Size Guide.)*
- **Deployment & Final QA:**
  - Provision PostgreSQL + deploy FastAPI on **Railway or Render** (auto-run `alembic upgrade head` + seed on first boot, configure CORS for Vercel origin).
  - Deploy Vite React app on **Vercel** with `VITE_API_BASE_URL` env var and `vercel.json` SPA rewrite (`/* -> /index.html`).
  - Smoke-test full flow on live URLs (Home → Filter/Sort → Search → PDP → Cart → Wishlist/Demo Login → Unique Feature) on desktop `1280px` and mobile `390px`.
