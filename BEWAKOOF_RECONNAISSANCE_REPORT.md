# Bewakoof.com Reconnaissance Report (Reverse.Rebuilt.101)

**Target:** `https://www.bewakoof.com/`  
**Inspection Date:** 2026-12-19  
**Method:** Connected REA MCP server (`rea` `7.2.0` / `rea-agents` `7.2.0`) using `capture_browser_scenario` in owned `launch` mode (`Chromium@159.0.8154.59`, `1280×720`, `en-US`, `UTC`, light mode, disposable empty profile).  
**Safety Compliance:** Zero modifications to the live site, zero purchases or order submissions, zero real credentials used, and zero coding started.

---

## 1. Evidence & Artifact Index

All 22 session records (11 browser scenarios + 11 summary views, `0` unknowns) were exported to:
- **Master Evidence Bundle:** `C:\Users\admin\.gemini\antigravity\brain\4103272f-4055-438d-b6c3-019c19bbed5d\scratch\bundle_final.json` (77.1 MB)
- **Extracted Screenshots & Data:** `C:\Users\admin\.gemini\antigravity\brain\4103272f-4055-438d-b6c3-019c19bbed5d\scratch\master\` (plus `out1`–`out4`)

| Evidence ID | Covered URL(s) | Captured Artifacts |
| :--- | :--- | :--- |
| `ev_447b236f50d9343c3d3a6cbec297038c3768ceb78419ab458bfb7ba2fc5b574f` | `/` (root gender-select screen) | PNG, DOM (198 KB), A11y, 194 net txns, 64 console |
| `ev_033d476527ebfbe339d049c213929c1663c0b6985b5502ac5aae1acb96a6e8a6` | `/` → click `button "men"` (dynamic Men homepage) | PNG, DOM, A11y, net events |
| `ev_2ca1dcd6337930fcb136c32bf00ee555b3066e84f47708b30db6d716860fd90d` | `/` → Men → toggle `WOMEN` → search input | PNG, DOM (741 KB), A11y (50 KB), net events |
| `ev_05c0d44933d44e2ff69eb8aba424c98080325516910c9fb96e28477901a9cf33` | `/men-clothing` → `/women-clothing` → `/accessories` | PNG, DOM, A11y, 682 net txns, 176 console |
| `ev_152d9b425d17fcc931b68c1c29c4b8813171c6a299b36fc0118e530c81133b00` | `/search/oversized` (404) → `/men-clothing` (sort DOM) | PNG, A11y, net events |
| *(in `bundle_final.json`)* | `/search?q=oversized` (real search results PLP) | PNG, A11y, net events |
| `ev_e3478761659df1ae5047fbee692ae8d333a1e2ede40ced40ccd799c7e4a48188` | 3 PDPs: Oversized T-shirt, Heavy Duty Hoodie, Suede Sneakers | PNG, DOM, A11y, net events |
| `ev_6ada0f25fe463adaacfe30785bdfa1e39a0a8f5868e52a41fc4dbf3d2b2fd0c1` | PDP → Size Guide modal (`?bottomsheet=sizechart`) | PNG, A11y, net events |
| `ev_028efe42db72c378d6e078d995e0cbdc2bde38529658c69320183c805b39d8bc` | PDP → select `M` → `add to bag` → `/cart` | PNG, DOM, A11y, net events |
| `ev_2ba1662f04d3e2fa3c1a97049e172f0aa0cdd03b997b976b989e56ebe3ca8d20` | `/login?src=/` → `/wishlist` → `/orders` | PNG, DOM, A11y, net events |
| `ev_2dd1be1173fa6b48bb4c0c3c56b6a01a2fd573c7d8e05ccb36ced29453c144cd` | Offers → Contact Us → Fanbook → `/myaccount` | PNG, DOM, A11y, net events |

---

## 2. Architecture & Tech Stack Observations

- **Frontend Framework:** Next.js (`/_next/static/css/*.css`, `/_next/static/media/*.woff2`) combined with **styled-components** (`sc-*` class names) and utility CSS (Tailwind-like classes such as `cursor-pointer flex items-center !text-[14px]`).
- **Carousel Library:** Swiper (`--swiper-navigation-size: 44px`, `--swiper-theme-color: #007aff`, `data-testid="main-swiper"`).
- **Testing / Accessibility Instrumentation:** Rich `data-testid` coverage (476 unique values observed across captured pages).
- **Observed Backend Microservices:**
  - `https://api-prod.bewakoof.com` — CMS/config objects, collection widgets, product recommendations, reviews, user profile.
  - `https://cart-prod.bewakoof.com` — cart read/count/add, rate-slab, flash-sale timer, abandoned cart.
  - `https://polaris-prod.bewakoof.com` — product discount/offer evaluation engine.
  - `https://images.bewakoof.com` — CDN for product photos, banners, icons, collabs.
  - `https://analytics.bewakoof.com` — first-party event/experiment telemetry (GrowthBook-style `gb_experiment_viewed`).
- **Observed Third-Party Integrations (40 origins):**
  - Checkout/Auth: GoKwik (`pdp.gokwik.co`, `gkx.gokwik.co`, `sdk.gokwik.co`, `hits.gokwik.co`)
  - Support Chatbot: Robylon AI (`api.robylon.ai`, `chatbot.robylon.ai`)
  - Analytics/Attribution/Ads: Google Analytics / GTM / Google Ads, Firebase (Installations, Remote Config), Microsoft Clarity, CleverTap (`eu1.clevertap-prod.com`), Branch.io, Facebook Pixel, Snapchat Pixel, Taboola, Tapad, Bing.
- **Active A/B Experiments Observed in Telemetry:** `hp_studio_redirect`, `gh_half_cart`, `gh_abfrl_logo_web`, `gh_bundle_offers`, `gh_placebo_hp`, `other_size`, `gh_pdp_best_price`, `sdd_ndd_phase_v1`, `gh_plp_key_highlights_v1`, `gh_best_seller_v1`, `gh_oms_tracking`, `plp_sorting_logic_v3`, `studio_product_size_selector`, `gh_custom_order_cancel`, `gh_pdp_ymal_feed_v1`, `gh_custom_order_exchange`, `studio_surprise_coupon`, `studio_filter`, `wallet_cod_eligibility`, `gh_plp_atc_v1`, `gh_pdp_offer_savings`, `gh_pdp_atc_fbt_v1`, `gh_forward_flow`, `gh_cohort_homepage`, `gh_dynamic_homepage`, `gh_studio_gtc`, `hp_product_card`, `hp_master_product_widget`, `design_of_the_week`.

---

## 3. Complete Route & Page Map

| Page / Flow | Observed URL | Auth Required? | Notes |
| :--- | :--- | :--- | :--- |
| Root / Gender Select | `/` | No | Yellow editorial collab splash with `MEN` & `WOMEN` buttons |
| Dynamic Storefront (Men/Women) | `/` *(client state swap)* | No | Same URL after clicking `MEN`/`WOMEN`; pill toggle switches feeds |
| Men Clothing PLP | `/men-clothing` | No | `Clothes for Men` — 1,619 products |
| Women Clothing PLP | `/women-clothing` | No | `Women's Clothing` — 939 products |
| Accessories PLP | `/accessories` | No | `Accessories` — 108 products |
| Search Results PLP | `/search?q=<query>` | No | `Search Results For : "Oversized"` — 2,887 products |
| Product Detail Page (PDP) | `/p/<slug>` | No | e.g., `/p/mens-white-better-better-graphic-printed-oversized-t-shirt` |
| Size Guide Modal | `/p/<slug>?bottomsheet=sizechart` | No | Opens centered modal with URL query parameter state |
| Shopping Bag / Cart | `/cart` | No | Works for guest carts; minimal header |
| Login / Signup | `/login?src=<returnPath>` | No | Split-screen OTP + Google/Facebook OAuth |
| Wishlist | `/wishlist` → redirects to `/login?src=%2Fwishlist` | **Yes** | Server/client redirect preserves return URL |
| Orders / Track Order | `/orders` → redirects to `/login?src=%2Forders` | **Yes** | Also linked as `/orders?status=returned` |
| Profile / My Account | `/myaccount` → redirects to `/login?src=%2Fmyaccount` | **Yes** | Redirects unauthenticated users |
| Offers & Coupons | `/campaign/delights-coupons-discounts-offers-sale` | No | Stacked promo banner cards (`CARGOS100`, `DENIM100`, etc.) |
| Contact Us / FAQ | `/contact-us` → `/contact-us?pageId=%2Fcontact-us%2Forder-delivery-payment` | No | Help hero, WhatsApp/AI Assistant cards, FAQ search & tabs |
| Fanbook (Community) | `/fanbook-testimonial-reviews` | No | Yellow "Bewakoof Squad" banner + UGC Instagram lookbook |
| Custom 404 | `/search/oversized` *(invalid route)* | No | UFO abducting yellow tee forming `404`, `"Oh SNAP !"` |

### Additional Footer & Category Routes Linked on Site
- **Customer Service / Company:** `/about-us/our-story`, `/terms-and-conditions`, `/privacy-policy-and-disclaimer`, `/careers`, `/contact-us/refund-or-return`, `/contact-us/order-delivery-payment`, `/sitemap`
- **Men's Categories:** `/top-wear-for-men`, `/men-new-arrivals-collection`, `/men-t-shirts`, `/men-hoodies-sweatshirts`, `/oversized-t-shirts-for-men`, `/men-full-sleeve-t-shirts`, `/white-t-shirts-for-men`, `/crew-neck-t-shirts-for-men`, `/half-sleeve-t-shirts-for-men`, `/men-printed-tshirts`, `/men-plain-t-shirts`, `/plus-size-t-shirts-for-men`, `/men-vests`, `/polo-t-shirts-for-men`, `/men-plus-size-shirts`, `/men-sweaters`, `/men-jackets`, `/mens-combo-t-shirt`, `/men-shirts`, `/men-nightwear`, `/mens-innerwear`, `/black-shirts-for-men`, `/men-bottom-wear-collection`, `/men-pajamas`, `/men-boxer-shorts`, `/men-shorts`, `/men-joggers`, `/cargo-joggers-for-men`, `/old-money-outfits-for-men`, `/track-pants-for-men`, `/mens-denim`, `/men-sweatpants`, `/men-pants`, `/men-flip-flops`, `/men-sliders`
- **Women's Categories:** `/top-wear-for-women`, `/women-new-arrivals-collection`, `/women-t-shirts`, `/fashion-tops`, `/women-loose-t-shirts`, `/women-tank-tops`, `/women-hoodies-sweatshirts`, `/women-dresses`, `/women-3-4-sleeve-t-shirts`, `/women-kurtas`, `/womens-combo-t-shirt`, `/women-nightwear`, `/plus-size-store-for-women`, `/bottom-wear-for-women`, `/women-co-ord-sets`, `/women-pajamas`, `/women-boxer-shorts`, `/womens-denims`, `/women-wide-leg-jeans`, `/jeggings-for-women`, `/women-joggers-sweatpants`, `/women-pants`, `/cargo-pants-for-women`, `/track-pants-for-women`, `/women-shorts`, `/bags`, `/laptop-bags`, `/small-backpacks`, `/women-sliders`, `/women-flip-flops`
- **Merch & Mobile Covers:** `/marvel-merchandise`, `/disney-merchandise`, `/avengers-merchandise`, `/star-wars-merchandise`, `/batman-merchandise`, `/superman-merchandise`, `/joker-merchandise`, `/mobile-covers-india/<brand>-cases-back-covers`, `/anime-phone-covers`
- **Brand Pages:** `/bewakoof`, `/footwear`, `/casual-shoes`, `/new-arrivals`, `/bestseller`

---

## 4. Detailed Feature & UI Reconnaissance

### 4.1 Header & Navigation Shell
Three header variants were observed across the site:
1. **Standard Storefront Header** (used on `/`, `/men-clothing`, `/women-clothing`, `/accessories`, `/search`, `/p/*`, `/campaign/*`, `/contact-us`, `/fanbook`):
   - **Top Utility Strip** (subtle `#F5F5F5` / `#FAFAFA`, small text):
     - Left: `Offers`, `Fanbook`, `Download App` (phone icon), `Find a store near me`
     - Right: `Contact Us`, `Track Order`
     *(Note: The top utility strip is hidden on PLPs/PDPs/Contact/Fanbook to prioritize vertical space.)*
   - **Primary Sticky Nav Bar** (white background, thin bottom border `#E0E0E0`):
     - Left: `bewakoof®` logo (`/`), primary nav links: `MEN` (`/men-clothing`), `WOMEN` (`/women-clothing`), `ACCESSORIES` (`/accessories`).
     - Center: Rounded search bar (`#F5F5F5` fill, magnifying glass icon, placeholder `"Search by products"`).
     - Right: Vertical divider `|`, `LOGIN` (`/login?src=<currentPath>`), Wishlist heart icon (`/wishlist`), Shopping bag icon (shows yellow count badge when `cartCount > 0`), and Aditya Birla Fashion & Retail emblem (A/B experiment `gh_abfrl_logo_web`).
2. **Auth Header** (`/login`): Logo + `MEN`, `WOMEN`, `ACCESSORIES` only (no search/cart/wishlist).
3. **Checkout/Cart Header** (`/cart`): Distraction-free — only `bewakoof®` logo linking to `/`.

### 4.2 Homepage — Two Distinct States
1. **Initial Root Gate (`/` before gender selection):**
   - Cream announcement bar directly under header: `10 Crores+ Products Sold` / `2 Crores+ Customers Bought`.
   - Full-viewport yellow (`#FDD835` / `#FFC40D`) diagonal grid background with pop-culture collab characters along the bottom edge (Demon Slayer, Deadpool, Wolverine, SpongeBob, Black Panther, Tom & Jerry, Dr. Doom, Minions, Luffy, Moon Knight, Naruto).
   - Centered `bewakoof` wordmark + bold `SHOP FOR` headline + 2 large rounded portrait cards with bottom pill CTA buttons (`MEN`, `WOMEN`) and Aditya Birla badge in top-right corner.
2. **Dynamic Merchandising Homepage (`/` after selecting `MEN` or `WOMEN`):**
   - URL stays `/` (swapped client-side).
   - **Sub-nav bar:** Pill-shaped segmented toggle (`MEN` / `WOMEN`, active pill `#FDD835`) on the left + horizontal category strip on the right:
     - Men: `CLEARANCE`, `ACCESSORIES`, `CUSTOMIZATION`, `PLUS SIZE`, `PARTY ANIMAL`, `SNEAKERS`, `OFFICIAL MERCH`, `BEWAKOOF AIR`, `HEAVY DUTY`, `BESTSELLERS`
     - Women: `CLEARANCE`, `SNEAKERS`, `ACCESSORIES`, `CUSTOMIZATION`, `PLUS SIZE`, `OFFICIAL MERCH`, ...
   - **Hero Carousel:** 3-up horizontal banner cards (auto-advancing Swiper with pagination dots below; observed slides: `Harry Potter LIVE NOW`, `DECEMBER ESSENTIALS — Hoodies & Sweatshirts`, `CERTIFIED COOL LAYER — Jackets`, `HIGH ON STYLE WHEN LOW IN DEGREE — Sweaters`, `OVERSIZED, CLASSICS & MORE`).
   - **Merchandising Sections** (driven by `/v1/app-objects` dynamic CMS JSON and `/v2/collection/widgets`):
     - `BESTSELLERS` horizontal product carousel (with rating badge, fit label, brand, wishlist heart, title, price/MRP/discount)
     - `WINTER STEALS`, `Savings Corner`, `Fit Check`, `Shop by Category`, `Trending Categories`, `Denims`, `The Pants Edit`, `Cargos Coupon Code`, `Accessories`, etc. (seen via `hp-image-*` test IDs & API calls).
   - **Footer:** Dark `#181818`/`#212121` multi-column layout featuring:
     - Yellow `bewakoof®` logo
     - 4 top columns: `CUSTOMER SERVICE` (Contact, Track Order, Return Order, Cancel Order), `COMPANY` (About Us, T&C, Privacy Policy, Careers), `CONNECT WITH US` (FB 4.7M, IG 1M, Twitter, Pinterest, Snapchat, Apple, Email), `KEEP UP TO DATE` (email input + yellow `SUBSCRIBE` button)
     - Trust strip: `15 Days Return Policy*`, `Cash On Delivery*`, `DOWNLOAD THE APP` (Google Play & App Store badges), `100% SECURE PAYMENT` (payment gateway icons)
     - Massive SEO category link directory (`Men's Clothing`, `Women's Clothing`, `Mobile Covers`, `Featured`, `Fanbook`, `Offers`, `Sitemap`).

### 4.3 Product Listing Pages (PLPs) & Search Results
Inspected on `/men-clothing`, `/women-clothing`, `/accessories`, and `/search?q=oversized`.

- **Category PLP Header:**
  - Full-width blue announcement bar (`FREE SHIPPING on all orders above ₹999` with truck icon) — *not shown on `/search?q=...`*.
  - Breadcrumb (`Home > Men Clothing`).
  - Title + count (`Clothes for Men 1619 Products`, `Women's Clothing 939 Products`, `Accessories 108 Products`, `Search Results For : "Oversized" 2887 Products`).
  - Sort dropdown button on right (`Sort by : Popularity`).
- **Sort Options** (all 5 confirmed from DOM `data-testid`s):
  1. `Popularity` (`sort-option-text-popular`)
  2. `Bestseller` (`sort-option-text-bestseller`)
  3. `New Arrival` (`sort-option-text-new`)
  4. `Price : High to Low` (`sort-option-text-high`)
  5. `Price : Low to High` (`sort-option-text-low`)
- **Left Filter Sidebar (`Filters` + `Clear All`):**
  Accordion sections confirmed via `data-testid="plp-desktop-filter-*"`:
  - `Gender` (`Men`, `Women`, `Unisex` — with counts on category PLPs, without counts on search)
  - `Category` (`T-Shirt`, `Shirt`, `Hoodies`, `Sweatshirt`, `Jeans`, `Dress`, `Vest`, `Joggers`, `Casual Shoes`, `Sliders`, `Caps`, `Clogs`, `Backpack`, + `View all`/`Show`)
  - `Sizes` (`XS`, `S`, `M`, `L`, `XL`, ...; `UK-6`–`UK-10` on footwear/accessories)
  - `Brand` (`Bewakoof®`, `Bewakoof Heavy Duty® 1.0`, `Bewakoof Air® 1.0`, `Party Animal by Bewakoof`, `Bewakoof American Pima`)
  - `Color`
  - `Pattern` / `Design` (`Graphic Print`, `Solid`, `Typography`, `All Over Print`, `Embroidered`)
  - `Fit` (`Oversized Fit`, `Relaxed Fit`, `Super Loose Fit`, `Baggy Fit`, `Straight Fit`)
  - `Price` (`price_range`)
  - `Collaboration` / `Designer`
  - `Offers`
  - `Discount`
  - `Ratings`
  - `More Filters`
  - *(Note: Mobile filter drawer DOM also exists with `filter-mobile-tabs-left`/`right` & `Apply` button.)*
- **Product Card Anatomy (3-column desktop grid):**
  - Rounded image container (`border-radius: 0.75rem`), subtle aspect ratio (~4:5 portrait)
  - Top-left fit badge pill (white/translucent): e.g., `OVERSIZED FIT`, `BOXY FIT`, `BOYFRIEND FIT`, `SLIM STRAIGHT FIT`
  - Bottom-left rating badge pill (white with yellow star): e.g., `★ 4.6`
  - Bottom-right color swatch indicator pill (circular overlapping color dots + `+1`/`+2` count when multiple variants exist)
  - Below image:
    - Row 1: Brand/collab name (bold dark) on left + Wishlist heart icon button on right
    - Row 2: Product title (single line truncated with ellipsis, muted gray `#757575`)
    - Row 3: Selling price (bold `₹1,199`) + strikethrough MRP (`₹1,899`, muted gray) + discount (`36% OFF`, green)
    - Row 4 (optional): `Bestseller` tag / green offer tag with `%` icon (`Buy 2 get 10% off`, `Buy 2 for 1099`)
- **Pagination:** Infinite scrolling (`data-testid="plp-infinite-loading"`).
- **Search Behavior Note:** Pressing Enter on the header search input did not navigate automatically during headless fill+press on the homepage (likely expects clicking a dropdown item or form submit wiring); directly navigating to `/search?q=<term>` renders the live search results PLP cleanly, while `/search/<term>` hits the 404 page.

### 4.4 Product Detail Pages (PDPs)
Inspected 3 distinct product types:
1. Oversized T-shirt (`/p/mens-white-better-better-graphic-printed-oversized-t-shirt`, ID `629620`)
2. Heavy Duty Hoodie with 2 colors (`/p/mens-dark-shadow-grey-hoodies`, ID `1007399`)
3. Suede Leather Sneakers with 4 colors & UK sizing (`/p/mens-rippers-classico-english-blue-color-block-suede-leather-sneakers`, ID `1007346`)

- **Breadcrumb:** `Home > Topwear > T Shirts > Product Name` (or `Home > Footwear > Casual Shoes > Product Name`).
- **2-Column Layout:**
  - **Left (~58–60%): Image Gallery**
    - Vertical thumbnail rail on left (active thumb gets solid dark border, bottom chevron button scrolls rail).
    - Large rounded main photo viewer (`OVERSIZED FIT` badge top-left, circular white `>` next button on right edge). Up to 10 slides observed.
  - **Right (~40–42%): Purchase Panel**
    - Brand link (`Bewakoof®` → `/bewakoof`, or `Bewakoof Heavy Duty® 1.0`)
    - Product title (muted gray)
    - Price row: Bold selling price (`₹699`) + strikethrough MRP (`₹1,299`) + green discount (`46% OFF`) + `Inclusive of all taxes` + floating rating pill (`★ 4.7 | 615`) on right
    - Purple promo chip: `Get it for as low as ₹600` + info icon `(i)`
    - Fabric attribute pill: e.g., `Premium Dense Fabric` / `Thick Premium Fabric`
    - **Colour Variants** (when available): Image-thumbnail swatches (`Colour: Blue` / `Colour: Dark Shadow`) with white checkmark badge overlay on active variant
    - **Size Selector:** `Select Size` label + blue `Size guide >` link + rounded-square buttons (`S`, `M`, `L`, `XL`, `2XL`, `3XL` for apparel; `UK 6`–`UK 11` for footwear). Selecting a size highlights it in **#FDD835 yellow** and dynamically displays garment dimensions beneath (e.g., `Garment "(In Inches)" Chest : 44 | Front Length : 29.75 | Sleeve Length : 10`).
    - **CTA Row:** Full-width `#FDD835` yellow `ADD TO BAG` button + square outlined Wishlist heart button.
      - **Post-Add State (verified!):** Header cart icon shows yellow badge `1`, a purple ribbon (`Get 46% + extra ₹200 OFF · USE SWAGAT`) appears above the button, and the primary button turns **green `GO TO BAG →`**!
    - **Save Extra With These Offers:** Horizontal ticket-style cards with dashed border, coupon icon, title (`Coupon - SWAGAT` / `Buy 2 for 1199`), terms, green savings pill (`Save ₹93`), and `Copy code` or `View All Items >` action.
    - **Delivery Serviceability:** `Enter Pincode` input + `Check` button + free shipping indicator.
    - **Key Highlights Grid:** Attribute pairs (e.g., `Design`, `Sole Material`, `Material`, `Occasion`, `Fastening`, `Ankle Height`).
    - **Accordions:** `Product Description`, `Manufacture, Care and Fit`, `15 Days Returns & Exchange`.
    - **Trust Strip:** `Quality Assurance`, `100% Secure Payment`, `Easy returns & refunds`, `Learn More`.
    - **Below-the-fold APIs observed:** Reviews (`/v1/rr/product/{id}/review`), Similar Products (`/v2/product/{id}/recommendations`), Cross-sell / FBT (`/v2/product/recommendation_list`).
- **Size Guide Modal (`?bottomsheet=sizechart`):**
  - Product thumbnail + price + rating header.
  - 3 tabs: `Size Chart`, `How to measure`, `Fit Guide`.
  - Fit subtitle (`Oversized fit — Super Loose On Body Thoda Hawa Aane De`) + `Inches` / `Cms` toggle pill.
  - Radio-selectable size table (`Size`, `Chest`, `Front Length`, `Sleeve Length`).
  - Bottom `ADD TO BAG` button (disabled pale yellow until a radio size is selected).

### 4.5 Cart Page (`/cart`)
Verified after adding `Men's White Better & Better Graphic Printed Oversized T-shirt` (`Size: M`, `Qty: 1`):
- **Header:** Minimal logo-only bar (`bewakoof®` → `/`).
- **Page Heading:** `My Bag (1 Item)`.
- **2-Column Layout:**
  - **Left Column (~62%):**
    - Free-delivery threshold bar (`Shop for ₹300 more to get free delivery` — truck/percent icon, light blue border).
    - Combo offer wrapper card (`Buy 2 for 1199 — Add 1 more item to unlock this offer` + outlined `Add Item` button) housing the cart line item(s):
      - Square thumbnail, Brand, Title, green truck `Ships in 1-2 days`, top-right `×` Remove button.
      - Inline pill dropdowns: `Size : M ⌄` and `Qty : 1 ⌄`.
      - Right-aligned price (`₹699`), strikethrough MRP (`₹1,299`), green savings text (`₹600 saved`).
  - **Right Column (~38%):**
    - Pincode estimate bar (`Enter pincode for delivery estimate`, cream background `#FFF9DC`-ish).
    - `Best offer for you` card (purple border/pill): `SWAGAT - Flat ₹200 OFF on orders above ₹1499, *not applicable on bundle offers.` + `Add Item` button + `Apply More Coupons/Gift Cards >` row.
    - Collapsible **`Price Summary`** card (`Total ₹729`; expanded breakdown in DOM: `Total MRP ₹1,299`, `Bag Discount -₹600`, `Delivery Fee ₹30`).
    - Full-width `#FDD835` yellow **`PROCEED`** button.
    - 3-column trust strip: `QUALITY ASSURANCE`, `100% SECURE PAYMENT`, `EASY RETURNS & INSTANT REFUNDS`.
- *Observed DOM/Visual Discrepancy:* At `₹699`, the visible desktop UI shows `Shop for ₹300 more to get free delivery` and `Total ₹729` (₹699 + ₹30 fee), while hidden/responsive DOM text also contains `Yayy! FREE delivery on this order!`.

### 4.6 Auth, Wishlist, Orders & Profile Flows
- **Login / Signup (`/login?src=...`):**
  - 50/50 split screen: Left side dark editorial visual (`bewakoof` yellow logo box + `ALL EYES ON YOU` + two models); right side white form with `Login / Signup`, `+91` Indian flag mobile number input, `CONTINUE` button (disabled grey until valid 10-digit input), `OR` divider, `Google` and `Facebook` OAuth buttons, and `T&C` / `Privacy Policy` links.
  - Preserves deep-link return URL via `?src=` query param.
- **Auth-Protected Routes (verified logged-out redirects):**
  - `/wishlist` → `/login?src=%2Fwishlist`
  - `/orders` → `/login?src=%2Forders`
  - `/myaccount` → `/login?src=%2Fmyaccount`
  - *(Authenticated views of Wishlist, Orders/Tracking, and Profile could not be inspected without credentials.)*

### 4.7 Secondary Shopping & Brand Pages
- **Offers (`/campaign/delights-coupons-discounts-offers-sale`):** Centered heading (`Bewakoof Offers`) + vertically stacked promotional banner cards (`USE CODE: CARGOS100`, `USE CODE: DENIM100`, etc.).
- **Contact Us / Help Center (`/contact-us?pageId=%2Fcontact-us%2Forder-delivery-payment`):** Light grey hero banner with paper-plane illustration, two quick-action cards (`WhatsApp Us — We're here 24/7`, `Smart Assistant — Instant help`), FAQ search box (`Search FAQ's`), left category tabs (`Orders, Delivery & Payment`, `Cancellations`, `Refunds & Returns`), and expandable FAQ accordions.
- **Fanbook (`/fanbook-testimonial-reviews`):** Bright yellow hero banner (`Bewakoof® Squad — Claim The Spotlight At Bewakoof®`) with tilted Polaroid-style UGC cards (`@ksanskriti`, `@_aniket_khatri`, `@ritz.gautam`), soft lavender `"Your Own Runway"` section (`#BewakoofOfficial`), and community photo grid.

---

## 5. Observed Backend API Inventory

| Method | Status | Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | 200 | `https://api-prod.bewakoof.com/v1/app-objects?dt&objects` | CMS configs (`desktop_header_menu_v1`, `footer_links`, `footer_content`, `campaign/mens-home-new-dynamic`, `campaign/womens-home-new-dynamic`, `loyalty_program_v3`, `pdp_attributes`, `flash_sale`, etc.) |
| `GET` | 200 | `https://api-prod.bewakoof.com/v2/collection/widgets` | Homepage/PLP product carousels (`module`, `filter`, `limit`, `sort`, `url`, `view_more_link`) |
| `GET` | 200 | `https://api-prod.bewakoof.com/v2/product/{id}/recommendations` | PDP similar products carousel |
| `GET` | 200 | `https://api-prod.bewakoof.com/v2/product/recommendation_list` | PDP cross-sell / FBT list |
| `GET` | 200 | `https://api-prod.bewakoof.com/v1/rr/product/{id}/review` | Product reviews & rating aggregations (`from`, `size`, `aggregations`) |
| `GET` | 200 | `https://api-prod.bewakoof.com/v2/user/me/profile` | Current user profile |
| `GET` | 404 | `https://api-prod.bewakoof.com/v1/user-analytics/seg` | User segmentation (404 for anonymous session) |
| `GET` | 200 | `https://polaris-prod.bewakoof.com/discount/product/{id}?cart=true` | Active coupons, combos, and best-price calculation |
| `GET` | 200 | `https://cart-prod.bewakoof.com/cart/` | Full cart contents & totals |
| `GET` | 200 | `https://cart-prod.bewakoof.com/cart/count?running-out-of-stock=true` | Header bag badge count |
| `POST` | 201 | `https://cart-prod.bewakoof.com/cart/item/add` | Add item/variant/size to cart |
| `GET` | 200 | `https://cart-prod.bewakoof.com/cart/rate-slab` | Shipping / free-delivery threshold slabs |
| `GET` | 200 | `https://cart-prod.bewakoof.com/cart/flash-sale-timer` | Countdown timer metadata |
| `GET` | 200/404 | `https://cart-prod.bewakoof.com/cart/abandoned` | Abandoned cart check |

---

## 6. Design System, Typography & Visual Tokens

Directly extracted from inline CSS custom properties on `bewakoof.com` (72 total vars; highlights below):

### Colors
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#fdd835` | Brand yellow: CTAs (`ADD TO BAG`, `PROCEED`, `SUBSCRIBE`), active pills, badges |
| `--color-primary-hover` | `#fbc02d` | Button hover state |
| `--color-secondary` | `#000000` | High-contrast logo, active borders, dark headings |
| `--color-secondary-hover` | `#1a1a1a` | Dark button hover |
| `--color-accent` | `#ff6f00` | Promotional highlights |
| `--color-success` | `#00c853` | Savings, discount percentages, `GO TO BAG` CTA |
| `--color-warning` | `#ffc400` | Rating stars, warning states |
| `--color-error` | `#ff1744` | Validation / errors |
| `--color-info` | `#00b0ff` | Info / free shipping strip (visual blue `#1E7CC2`-ish) |
| `--color-text-primary` | `#212121` | Body & heading text |
| `--color-text-secondary` | `#757575` | Product subtitles, muted labels |
| `--color-text-muted` | `#9e9e9e` | Breadcrumbs, placeholders, strikethrough MRP |
| `--color-background-primary` | `#ffffff` | Main canvas, cards |
| `--color-background-secondary` | `#fafafa` | Subtle section surfaces |
| `--color-background-tertiary` | `#f5f5f5` | Search input, utility bar |
| `--color-background-dark` | `#212121` | Global footer |
| `--color-border` / `--color-border-light` | `#e0e0e0` / `#eeeeee` | Dividers, card borders |
| *(observed extra accent)* | `#7c3aed`-tint / `#207BB4` | Best-price & coupon promo pill (purple tint), `Size guide >` link (blue) |

### Typography
- **Primary Body/UI Font:** `Montserrat` (`font-family: montserrat, sans-serif`, loaded via `/_next/static/media/e1c529c04de64b40-s.p.woff2`).
- **Display/Hero Font:** `BaseNeueTrial-SuperExpBold.ttf` (`/font/BaseNeueTrial-SuperExpBold.ttf`) — used on bold editorial splash headlines (`SHOP FOR`).
- **Type Scale:** `--text-xs: 0.75rem`, `--text-sm: 0.875rem`, `--text-base: 1rem`, `--text-lg: 1.125rem`, `--text-xl: 1.25rem`, `--text-2xl: 1.5rem`, `--text-3xl: 2rem`, `--text-4xl: 2.5rem`, `--text-5xl: 3rem`.
- **Weights:** `300`, `400`, `500`, `600`, `700`, `800`.
- **Line Heights:** `--leading-tight: 1.2`, `--leading-normal: 1.5`, `--leading-relaxed: 1.8`.

### Radii, Spacing, Shadows & Transitions
- **Radii:** `sm: 0.25rem`, `base: 0.5rem`, `md: 0.75rem` (product cards), `lg: 1rem`, `xl: 1.5rem`, `2xl: 2rem`, `full: 9999px` (pills/badges).
- **Spacing:** `xs: 0.25rem`, `sm: 0.5rem`, `md: 1rem`, `lg: 1.5rem`, `xl: 2rem`, `2xl: 3rem`, `3xl: 4rem`.
- **Shadows:** `sm` (`0 2px 4px rgba(0,0,0,.08)`), `base` (`0 4px 6px rgba(0,0,0,.1)`), `md` (`0 6px 12px rgba(0,0,0,.12)`), `lg` (`0 12px 24px rgba(0,0,0,.15)`).
- **Transitions:** `fast: 100ms`, `base: 200ms`, `slow: 400ms` (`ease-in-out`).

---

## 7. Reusable Component Inventory

1. **`TopUtilityBar`** — Offers, Fanbook, Download App, Store Locator, Contact Us, Track Order.
2. **`SiteHeader`** — 3 variants (`storefront`, `auth`, `checkout`), sticky, logo, primary nav, live search bar, login/user menu, wishlist link, cart icon + count badge.
3. **`AnnouncementStrip`** — Rotating social-proof strip (`10 Crores+ Products Sold`) / Free Shipping banner.
4. **`GenderTogglePill`** — Segmented `MEN` / `WOMEN` switcher driving homepage content & category strip.
5. **`CategoryQuickStrip`** — Horizontally scrollable pill/text nav of featured collections.
6. **`HeroBannerCarousel`** — Multi-card Swiper carousel with pagination dots & autoplay.
7. **`ProductCarousel`** — Horizontal shelf (`BESTSELLERS`, `WINTER STEALS`, `Similar Products`) reusing `ProductCard`.
8. **`ProductCard`** — Image + fit badge + rating badge + color swatch dots (`+N`) + brand + wishlist button + truncated title + price/MRP/discount + offer/bestseller tag.
9. **`FilterSidebar` / `MobileFilterDrawer`** — Collapsible filter accordions (`Clear All`, checkboxes with optional counts, `View all`, mobile split-tab drawer).
10. **`SortControl`** — Dropdown/drawer with 5 canonical sort options.
11. **`Breadcrumbs`** — Consistent path trail on PLPs and PDPs.
12. **`ProductGallery`** — Vertical thumbnail rail + main swipeable viewport + next/prev arrows.
13. **`ColorSwatchSelector`** — Photo-thumbnail variants with active checkmark overlay.
14. **`SizeSelector` + `SizeGuideModal`** — Size buttons (`S`–`3XL` / `UK 6`–`UK 11`), live garment measurements line, tabbed modal (`Size Chart`, `How to measure`, `Fit Guide`) with `Inches`/`Cms` toggle.
15. **`OfferTicketCard`** — Dashed ticket-border promo card (`Copy code` or `View All Items`).
16. **`PincodeChecker`** — Input + `Check` button returning delivery estimate & COD/free-shipping eligibility.
17. **`CartItemCard` & `ComboOfferGroup`** — Wrapper for bundle progress + product row with inline `Size` / `Qty` dropdowns and remove icon.
18. **`PriceSummaryCard`** — Collapsible MRP/discount/delivery/total breakdown + `PROCEED` CTA.
19. **`TrustBadgeStrip`** — 3-icon horizontal strip (`Quality Assurance`, `100% Secure Payment`, `Easy Returns`).
20. **`GlobalFooter`** — 4-column nav/social/newsletter + trust/app badges + SEO link directory.
21. **`Accordion`** — Reused for PDP description/care/returns, PLP category FAQs, and Contact Us FAQs.
22. **`ToastNotification`** — `toast_SUCCESS_message` feedback (e.g., item added to bag, code copied).

---

## 8. Key Assets to Recreate / Source

*(Do not hotlink copyrighted Bewakoof brand/collab imagery in production without rights — replace with original hackathon assets or licensed stock/generated photography keeping matching aspect ratios.)*

- **Brand Logo:** Bold rounded geometric wordmark (`bewakoof®`) — light (on white header) and yellow (on dark footer).
- **Root Hero Art:** Diagonal yellow grid background + portrait cards for Men & Women (`~3:4` aspect ratio) + pop-culture graphic accents.
- **Hero Banners:** Square/landscape (`~4:4` to `4:3`) editorial campaign tiles.
- **Product Photography:** Portrait `4:5` cards (front, back, side, detail, fit/size-chart infographic slide).
- **Icons (SVG / Lucide):** Search, heart (outline/filled), shopping bag, truck (free shipping), star, chevron arrows, ticket/percent, pincode pin, check, close, filter/sort sliders, shield/refund trust icons, social icons.
- **Illustrations:** Paper-plane support graphic (`/contact-us`), UFO `404` illustration, empty-state graphics, payment method badges, app-store badges.
- **Typography:** Google Font `Montserrat` (weights 300–800) + bold condensed/extended display font for hero titles.

---

## 9. Limitations & Unknowns

- **No authenticated session:** `/wishlist`, `/orders`, and `/myaccount` redirected to `/login?src=...`. Authenticated UI layouts (saved items grid, order timeline/return flow, saved addresses, wallet/TriBe loyalty screen) remain unverified.
- **No real purchase/checkout:** GoKwik checkout modal, address selection, and payment screens were intentionally not triggered.
- **Search input dropdown:** Headless fill + Enter on `/` did not trigger navigation; the live search autocomplete/trending-searches popover needs manual/focus verification. `/search?q=<query>` was verified directly.
- **Live CDP listener/bundle tools:** `inspect_web_event_listeners` and `analyze_web_bundle` were not run because no user-owned browser was open at `http://127.0.0.1:9222`; all data came from REA `capture_browser_scenario` in owned `launch` mode.
- **Viewport scope:** Captures ran at desktop `1280×720`. Mobile responsive breakpoints were inferred from DOM test IDs (`mobile-header`, `filter-mobile-layout`, `bottomsheet=sizechart`) rather than mobile-viewport screenshots.
- **Snapshot point-in-time:** Banners, prices, product counts, and A/B experiment flags reflect a single session on `2026-12-19`.

---

## 10. Proposed Implementation Plan

### Tech Stack Recommendation
- **Framework:** **Next.js (App Router) + TypeScript** (mirrors Bewakoof's architecture & clean dynamic routes like `/p/[slug]`, `/[category]`, `/search`).
- **Styling:** **Tailwind CSS** configured with the exact CSS custom properties from Section 6 (`#fdd835`, `#000000`, `#00c853`, `Montserrat`).
- **Icons & Carousel:** `lucide-react` + `swiper` (or Embla Carousel).
- **State & Persistence:** React Context / **Zustand** with `localStorage` persistence for:
  - Gender preference (`men` / `women` / unselected gate)
  - Cart items (product, variant/color, size, qty, bundle/coupon calculation)
  - Wishlist items
  - Demo auth session (mock OTP `"1234"` + mock profile/orders so `/wishlist`, `/orders`, `/myaccount` work end-to-end without real credentials!)
- **Data Layer:** Typed local JSON/TS catalog (~40–60 rich mock products across Men, Women, Accessories, Footwear with multiple colors, sizes, ratings, reviews, offers, and `4:5` images) + clean service layer for filtering, sorting, searching, coupon evaluation, and pincode checks.

### Phased Build Roadmap

1. **Phase 1 — Foundation & Design System**
   - Initialize Next.js + TypeScript + Tailwind project in `reverse-rebuilt/`.
   - Load `Montserrat` + display font, define CSS tokens in `globals.css`.
   - Create core TypeScript types (`Product`, `Variant`, `CartItem`, `Coupon`, `Order`, `FilterState`) and seed catalog dataset covering Men, Women, Accessories, and Footwear.
   - Build reusable primitives: `Button`, `Badge`, `Accordion`, `Modal`, `Toast`, `Breadcrumbs`, `RatingPill`.

2. **Phase 2 — Global Shell & Homepage Experience**
   - Build `TopUtilityBar`, `SiteHeader` (3 variants + live cart badge + search autocomplete dropdown routing to `/search?q=...`), `AnnouncementStrip`, and `GlobalFooter` (with newsletter form).
   - Build `/` with the **two-state experience**:
     - Initial `SHOP FOR` yellow gender-select splash screen.
     - Dynamic storefront with `MEN`/`WOMEN` pill toggle, category quick strip, 3-up `HeroBannerCarousel`, `BESTSELLERS` & `WINTER STEALS` `ProductCarousel` shelves, and promo banner grids.

3. **Phase 3 — Discovery: PLPs, Search, Filters & Sorting**
   - Build reusable PLP template powering `/men-clothing`, `/women-clothing`, `/accessories`, category slugs (`/men-t-shirts`, `/footwear`, etc.), and `/search?q=...`.
   - Implement multi-facet `FilterSidebar` (desktop) + `MobileFilterDrawer` (`gender`, `category`, `sizes`, `brand`, `color`, `pattern`, `fit`, `price`, `offers`, `discount`, `ratings`, `Clear All`).
   - Implement 5-option `SortControl` (`Popularity`, `Bestseller`, `New Arrival`, `Price: High to Low`, `Price: Low to High`) synced to URL query params.
   - Build polished `ProductCard` with fit tag, rating pill, color swatch indicator, wishlist toggle, price/MRP/discount, bestseller & offer badges.

4. **Phase 4 — Product Detail Page (PDP) & Size Guide**
   - Build `/p/[slug]` with `ProductGallery` (vertical thumbnails + main slider + fit badge), `ColorSwatchSelector` (live image/title/color switch), `SizeSelector` (with live garment measurements), `SizeGuideModal` (`?bottomsheet=sizechart`, 3 tabs + Inches/Cms toggle + radio size picker), `OfferTicketCard` (one-click `Copy code` toast), `PincodeChecker`, `Key Highlights`, accordions, reviews summary, and `Similar Products` carousel.
   - Wire `ADD TO BAG` → yellow badge increment + green `GO TO BAG →` button + purple coupon nudge ribbon.

5. **Phase 5 — Cart, Auth, Wishlist, Orders & Profile**
   - Build `/cart` with distraction-free header, free-delivery progress bar, combo upsell wrapper, `CartItemCard` (inline `Size`/`Qty` dropdowns + remove), coupon drawer (`SWAGAT`, `CARGOS100`, `DENIM100`, `BUY2`), pincode estimator, collapsible `PriceSummaryCard`, and simulated checkout confirmation modal (no real payment).
   - Build `/login?src=...` split-screen mock OTP flow + redirect return handling.
   - Build protected pages (`/wishlist`, `/orders`, `/myaccount`) that redirect to `/login?src=...` when logged out, and render full working UIs when signed in with the demo account (including move-to-bag, order tracking timeline, return/cancel UI, saved addresses).

6. **Phase 6 — Secondary Pages, 404 & Verification**
   - Build `/campaign/delights-coupons-discounts-offers-sale` (Offers), `/contact-us` (Help Center with FAQ search & tabs), `/fanbook-testimonial-reviews` (UGC grid), and custom UFO `404` (`not-found.tsx`).
   - Run responsive checks (desktop `1280px` + mobile `390px`), verify every flow visually with screenshots, and compare side-by-side against our captured Bewakoof screenshots.
