# Design Tokens — Bewakoof.com Reference

All tokens below were extracted directly from `https://www.bewakoof.com/` inline CSS custom properties (72 variables total), computed DOM styles, and captured screenshots.

---

## 1. Color Palette (Exact Hex / RGBA)

### Brand & Semantic Tokens (Observed CSS Vars)
| CSS Variable | Value | Observed Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#fdd835` | Primary brand yellow: `ADD TO BAG`, `PROCEED`, `SUBSCRIBE`, active gender toggle pill, selected size chip, cart badge |
| `--color-primary-hover` | `#fbc02d` | Primary button hover state |
| `--color-secondary` | `#000000` | Logo wordmark, dark headings, active thumbnail border |
| `--color-secondary-hover` | `#1a1a1a` | Dark hover state |
| `--color-accent` | `#ff6f00` | Promotional highlights / badges |
| `--color-accent-hover` | `#ff8f00` | Accent hover |
| `--color-success` | `#00c853` | Savings callouts, `% OFF` badges, `GO TO BAG` CTA |
| `--color-warning` | `#ffc400` | Rating stars, warning states |
| `--color-error` | `#ff1744` | Form errors, destructive states |
| `--color-info` | `#00b0ff` | Info accents |
| `--color-overlay` | `rgba(0, 0, 0, 0.6)` | Modal backdrop (Size Guide, mobile drawers) |

### Neutral / Surface Tokens (Observed CSS Vars)
| CSS Variable | Value | Observed Usage |
| :--- | :--- | :--- |
| `--color-text-primary` | `#212121` | Headings, body copy, prices |
| `--color-text-secondary` | `#757575` | Product subtitles, muted labels, inactive tabs |
| `--color-text-muted` | `#9e9e9e` | Breadcrumbs, placeholders, strikethrough MRP |
| `--color-text-inverse` | `#ffffff` | Text on dark footer / primary dark / blue bars |
| `--color-background-primary` | `#ffffff` | Page canvas, cards, modals |
| `--color-background-secondary` | `#fafafa` | Subtle alternating surfaces |
| `--color-background-tertiary` | `#f5f5f5` | Search bar fill, utility strip |
| `--color-background-dark` | `#212121` | Global footer background |
| `--color-border` | `#e0e0e0` | Header divider, inputs, card outlines |
| `--color-border-dark` | `#bdbdbd` | Emphasized outlines |
| `--color-border-light` | `#eeeeee` | Subtle hairline separators |

### Additional Observed Brand / Component Colors
| Value | Observed Usage |
| :--- | :--- |
| `#ffc40d` | `msapplication-TileColor` / warm yellow hero splash accent |
| `#222222` | `<meta name="theme-color">` |
| `#207bb4` | Inline SVG stroke on `Size guide >` link (blue interactive links) |
| `#007aff` | `--swiper-theme-color` (carousel active indicator / default Swiper theme) |

*(Note: Soft purple-tinted coupon ribbons/pills, cream announcement strip `#fff9dc`-style, and green discount copy appear visually in screenshots; exact computed hex values for those minor accents were not dumped from external CSS bundles and can be approximated via Tailwind utilities like `bg-purple-50 border-purple-200 text-purple-700` and `bg-amber-50`.)*

---

## 2. Typography

### Font Families (Observed Loaded Assets)
| Role | Font | Source / Weight Notes |
| :--- | :--- | :--- |
| Primary Body / UI | `Montserrat`, `sans-serif` | Loaded via `/_next/static/media/e1c529c04de64b40-s.p.woff2`; inline rule `font-family: montserrat, sans-serif` |
| Display / Editorial Hero | `BaseNeueTrial-SuperExpBold` | Loaded via `/font/BaseNeueTrial-SuperExpBold.ttf` (used on root `SHOP FOR` splash headline; substitute with Google Font `Syne`, `Archivo Black`, or `Montserrat ExtraBold` for licensing safety) |
| Monospace | *(declared `--font-mono`, empty on root)* | System mono fallback |

### Font Weights (Observed CSS Vars)
| Token | Value |
| :--- | :--- |
| `--font-weight-light` | `300` |
| `--font-weight-regular` | `400` |
| `--font-weight-medium` | `500` |
| `--font-weight-semibold` | `600` |
| `--font-weight-bold` | `700` |
| `--font-weight-extrabold` | `800` |

### Font Sizes (Observed CSS Vars)
| Token | Value | px Equivalent (16px root) | Typical Usage |
| :--- | :--- | :---: | :--- |
| `--text-xs` | `0.75rem` | `12px` | Fit badges, utility bar, rating pills, offer tags, breadcrumbs |
| `--text-sm` | `0.875rem` | `14px` | Product card titles, nav links, filter items, buttons |
| `--text-base` | `1rem` | `16px` | Prices, body text, PDP descriptions |
| `--text-lg` | `1.125rem` | `18px` | Section subtitles, modal headings, brand titles on PDP |
| `--text-xl` | `1.25rem` | `20px` | PDP price, card group headers |
| `--text-2xl` | `1.5rem` | `24px` | PLP heading (`Clothes for Men`), `My Bag (1 Item)` |
| `--text-3xl` | `2rem` | `32px` | Page hero titles (`Bewakoof Offers`, `Login / Signup`) |
| `--text-4xl` | `2.5rem` | `40px` | Large editorial display text |
| `--text-5xl` | `3rem` | `48px` | Root splash `SHOP FOR` headline |

### Line Heights (Observed CSS Vars)
- `--leading-tight`: `1.2` (headings, prices, badges)
- `--leading-normal`: `1.5` (body copy, cards)
- `--leading-relaxed`: `1.8` (long-form descriptions, FAQs)

---

## 3. Spacing Scale (Observed CSS Vars)

| Token | Value | px Equivalent |
| :--- | :--- | :---: |
| `--spacing-xs` | `0.25rem` | `4px` |
| `--spacing-sm` | `0.5rem` | `8px` |
| `--spacing-md` | `1rem` | `16px` |
| `--spacing-lg` | `1.5rem` | `24px` |
| `--spacing-xl` | `2rem` | `32px` |
| `--spacing-2xl` | `3rem` | `48px` |
| `--spacing-3xl` | `4rem` | `64px` |

---

## 4. Border Radius (Observed CSS Vars)

| Token | Value | Typical Usage |
| :--- | :--- | :--- |
| `--radius-none` | `0` | Full-bleed banners, dividers |
| `--radius-sm` | `0.25rem` (`4px`) | Small chips, filter checkboxes, fit tags |
| `--radius-base` | `0.5rem` (`8px`) | Inputs, buttons (`ADD TO BAG`, `PROCEED`), size buttons |
| `--radius-md` | `0.75rem` (`12px`) | Product cards, coupon ticket cards, thumbnail rail items |
| `--radius-lg` | `1rem` (`16px`) | Main PDP gallery image, modals, banner cards |
| `--radius-xl` | `1.5rem` (`24px`) | Feature panels |
| `--radius-2xl` | `2rem` (`32px`) | Oversized containers |
| `--radius-full` | `9999px` | Gender toggle pill, rating pill, cart badge, swatch dots, circular arrows |

---

## 5. Shadows (Observed CSS Vars)

| Token | Value |
| :--- | :--- |
| `--shadow-sm` | `0 2px 4px rgba(0, 0, 0, 0.08)` |
| `--shadow-base` | `0 4px 6px rgba(0, 0, 0, 0.1)` |
| `--shadow-md` | `0 6px 12px rgba(0, 0, 0, 0.12)` |
| `--shadow-lg` | `0 12px 24px rgba(0, 0, 0, 0.15)` |
| `--shadow-xl` | `0 20px 40px rgba(0, 0, 0, 0.2)` |
| `--shadow-2xl` | `0 30px 60px rgba(0, 0, 0, 0.25)` |
| `--shadow-inner` | `inset 0 2px 4px rgba(0, 0, 0, 0.1)` |

---

## 6. Transitions & Misc (Observed CSS Vars)

- `--transition-fast`: `100ms ease-in-out`
- `--transition-base`: `200ms ease-in-out`
- `--transition-slow`: `400ms ease-in-out`
- `--swiper-navigation-size`: `44px`
- `--mask`: `radial-gradient(6px at 00% 43%,#0000 98%,#000)` *(ticket-notch cutout effect used on offer cards!)*

---

## 7. Breakpoints

Exact `@media` breakpoints from external minified CSS chunks were **not fully inspected** (skipped to fit 2-min limit). However, utility prefixes (`sm:`, desktop/mobile component splits `plp-desktop-*` / `filter-mobile-*`, and `1280×720` captures) align with standard Tailwind breakpoints recommended for our rebuild:

| Breakpoint | Min Width | Observed / Planned Layout Behavior |
| :--- | :---: | :--- |
| Mobile (default) | `0px` | Single-column PDP, 2-column PLP grid, mobile header + hamburger + filter/sort bottom drawer, sizechart bottomsheet |
| `sm` | `640px` | Larger cards, horizontal scroll shelves |
| `md` | `768px` | Tablet header, 2-column cart/PDP transitions |
| `lg` | `1024px` | Desktop header with search bar, left filter sidebar (~240–260px), 3-column PLP grid, 2-column PDP & cart |
| `xl` | `1280px` | Reference capture viewport (`1280×720`), max container ~`1280px`–`1320px` |
| `2xl` | `1536px` | Wide-screen centering with generous side padding |
