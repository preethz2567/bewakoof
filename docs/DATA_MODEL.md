# Data Model & Proposed PostgreSQL Schema

Inferred from Bewakoof.com's rendered UI, URL structure, filter facets, cart behavior, and observed API payloads — designed for **FastAPI + SQLAlchemy 2.x + Alembic + PostgreSQL**.

---

## 1. Core Domain Entities

| Entity | Purpose | Key Attributes |
| :--- | :--- | :--- |
| `users` | Auth & profile | `id`, `phone`, `email`, `full_name`, `gender_pref`, `created_at` |
| `categories` | Navigation & filter hierarchy | `id`, `slug`, `name`, `gender_scope`, `parent_id`, `sort_order`, `image_url` |
| `products` | Master catalog item (brand, fit, ratings, description) | `id`, `slug`, `title`, `brand`, `collaboration`, `gender`, `category_id`, `fit`, `pattern`, `fabric_tag`, `description`, `care_notes`, `highlights` (JSONB), `selling_price`, `mrp`, `discount_percent`, `rating_avg`, `rating_count`, `is_bestseller`, `is_new_arrival`, `popularity_score` |
| `product_variants` | Colorways of a product | `id`, `product_id`, `color_name`, `color_hex`, `swatch_image_url`, `is_default`, `selling_price_override`, `mrp_override` |
| `product_images` | Ordered gallery images per variant | `id`, `variant_id`, `url`, `alt`, `sort_order` |
| `product_sizes` | Inventory & measurements per variant + size | `id`, `variant_id`, `size_label` (`S`–`3XL` / `UK 6`–`UK 11`), `stock_qty`, `chest_in`, `length_in`, `sleeve_in`, `size_sort_order` |
| `offers` | Coupons & auto-applied combo rules | `id`, `code`, `type` (`coupon` / `combo`), `title`, `description`, `discount_type` (`flat` / `percent` / `bundle_price`), `discount_value`, `min_order_amount`, `min_qty`, `max_discount`, `is_auto_applied`, `active` |
| `product_offers` | M:N mapping of eligible offers per product | `product_id`, `offer_id` |
| `carts` | Guest (session token) or user cart | `id`, `session_id`, `user_id`, `applied_offer_id`, `updated_at` |
| `cart_items` | Line items with variant + size + qty | `id`, `cart_id`, `variant_id`, `size_label`, `quantity`, `created_at` |
| `wishlist_items` | Saved products per user | `id`, `user_id`, `product_id`, `created_at` |
| `orders` & `order_items` | Simulated orders & tracking status | `id`, `order_number`, `user_id`, `status`, `address_snapshot`, `subtotal_mrp`, `bag_discount`, `coupon_discount`, `delivery_fee`, `total_amount`, `created_at` |
| `addresses` | Saved delivery addresses | `id`, `user_id`, `full_name`, `phone`, `pincode`, `line1`, `city`, `state`, `is_default` |
| `reviews` | Product reviews & ratings | `id`, `product_id`, `user_name`, `rating`, `title`, `body`, `created_at` |
| `banners` | Homepage hero/promo tiles | `id`, `gender`, `placement`, `title`, `subtitle`, `badge`, `image_url`, `target_url`, `sort_order`, `active` |

---

## 2. Proposed PostgreSQL Schema (DDL)

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone           VARCHAR(15) UNIQUE,
    email           VARCHAR(255) UNIQUE,
    full_name       VARCHAR(120),
    gender_pref     VARCHAR(16) CHECK (gender_pref IN ('men', 'women', 'unisex')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categories
CREATE TABLE categories (
    id              SERIAL PRIMARY KEY,
    slug            VARCHAR(100) NOT NULL UNIQUE,
    name            VARCHAR(100) NOT NULL,
    gender_scope    VARCHAR(16) NOT NULL DEFAULT 'unisex'
                    CHECK (gender_scope IN ('men', 'women', 'unisex')),
    parent_id       INT REFERENCES categories(id) ON DELETE SET NULL,
    image_url       TEXT,
    sort_order      INT NOT NULL DEFAULT 0
);

-- 3. Products
CREATE TABLE products (
    id                  SERIAL PRIMARY KEY,
    slug                VARCHAR(200) NOT NULL UNIQUE,
    title               VARCHAR(255) NOT NULL,
    brand               VARCHAR(120) NOT NULL,
    collaboration       VARCHAR(120),
    gender              VARCHAR(16) NOT NULL CHECK (gender IN ('men', 'women', 'unisex')),
    category_id         INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    fit                 VARCHAR(64),               -- e.g. 'Oversized Fit', 'Boxy Fit'
    pattern             VARCHAR(64),               -- e.g. 'Graphic Print', 'Solid'
    fabric_tag          VARCHAR(80),               -- e.g. 'Premium Dense Fabric'
    description         TEXT,
    care_notes          TEXT,
    highlights          JSONB NOT NULL DEFAULT '{}'::jsonb, -- key-value pairs for Key Highlights
    selling_price       INT NOT NULL CHECK (selling_price >= 0), -- INR whole rupees
    mrp                 INT NOT NULL CHECK (mrp >= selling_price),
    discount_percent    INT GENERATED ALWAYS AS (
                            CASE WHEN mrp > 0 THEN ROUND(((mrp - selling_price)::numeric / mrp) * 100)::int ELSE 0 END
                        ) STORED,
    rating_avg          NUMERIC(2,1) NOT NULL DEFAULT 0.0 CHECK (rating_avg BETWEEN 0 AND 5),
    rating_count        INT NOT NULL DEFAULT 0,
    is_bestseller       BOOLEAN NOT NULL DEFAULT FALSE,
    is_new_arrival      BOOLEAN NOT NULL DEFAULT FALSE,
    popularity_score    INT NOT NULL DEFAULT 0,
    ships_in_label      VARCHAR(64) NOT NULL DEFAULT 'Ships in 1-2 days',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_gender_price ON products(gender, selling_price);
CREATE INDEX idx_products_popularity ON products(popularity_score DESC);
CREATE INDEX idx_products_created ON products(created_at DESC);
CREATE INDEX idx_products_search_title ON products USING GIN (to_tsvector('english', title || ' ' || brand));

-- 4. Product Variants (Colorways)
CREATE TABLE product_variants (
    id                      SERIAL PRIMARY KEY,
    product_id              INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku_prefix              VARCHAR(64) NOT NULL UNIQUE,
    color_name              VARCHAR(64) NOT NULL,
    color_hex               CHAR(7) NOT NULL DEFAULT '#000000',
    swatch_image_url        TEXT,
    is_default              BOOLEAN NOT NULL DEFAULT FALSE,
    selling_price_override  INT,
    mrp_override            INT
);

CREATE INDEX idx_variants_product ON product_variants(product_id);

-- 5. Product Images (per variant)
CREATE TABLE product_images (
    id              SERIAL PRIMARY KEY,
    variant_id      INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    url             TEXT NOT NULL,
    alt             VARCHAR(255) NOT NULL DEFAULT '',
    sort_order      INT NOT NULL DEFAULT 0
);

CREATE INDEX idx_images_variant_order ON product_images(variant_id, sort_order);

-- 6. Product Sizes & Stock (per variant)
CREATE TABLE product_sizes (
    id              SERIAL PRIMARY KEY,
    variant_id      INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    size_label      VARCHAR(16) NOT NULL,   -- 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'UK 6'..'UK 11'
    stock_qty       INT NOT NULL DEFAULT 25 CHECK (stock_qty >= 0),
    chest_in        NUMERIC(5,2),
    length_in       NUMERIC(5,2),
    sleeve_in       NUMERIC(5,2),
    size_sort_order INT NOT NULL DEFAULT 0,
    UNIQUE (variant_id, size_label)
);

CREATE INDEX idx_sizes_label ON product_sizes(size_label);

-- 7. Offers (Coupons & Combo Bundles)
CREATE TABLE offers (
    id                  SERIAL PRIMARY KEY,
    code                VARCHAR(40) UNIQUE,  -- e.g. 'SWAGAT', 'CARGOS100'; NULL for auto combos
    offer_type          VARCHAR(16) NOT NULL CHECK (offer_type IN ('coupon', 'combo')),
    title               VARCHAR(160) NOT NULL,
    description         TEXT NOT NULL,
    discount_type       VARCHAR(24) NOT NULL CHECK (discount_type IN ('flat', 'percent', 'bundle_price')),
    discount_value      INT NOT NULL CHECK (discount_value >= 0),
    min_order_amount    INT NOT NULL DEFAULT 0,
    min_qty             INT NOT NULL DEFAULT 1,
    max_discount        INT,
    is_auto_applied     BOOLEAN NOT NULL DEFAULT FALSE,
    active              BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE product_offers (
    product_id      INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    offer_id        INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, offer_id)
);

-- 8. Carts & Cart Items
CREATE TABLE carts (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          VARCHAR(128) UNIQUE,
    user_id             UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    applied_offer_id    INT REFERENCES offers(id) ON DELETE SET NULL,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (session_id IS NOT NULL OR user_id IS NOT NULL)
);

CREATE TABLE cart_items (
    id              SERIAL PRIMARY KEY,
    cart_id         UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    variant_id      INT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    size_label      VARCHAR(16) NOT NULL,
    quantity        INT NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (cart_id, variant_id, size_label)
);

-- 9. Wishlist
CREATE TABLE wishlist_items (
    id              SERIAL PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id      INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, product_id)
);

-- 10. Addresses & Orders (Simulated Checkout)
CREATE TABLE addresses (
    id              SERIAL PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name       VARCHAR(120) NOT NULL,
    phone           VARCHAR(15) NOT NULL,
    pincode         CHAR(6) NOT NULL,
    line1           VARCHAR(255) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    is_default      BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE orders (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number        VARCHAR(32) NOT NULL UNIQUE,
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status              VARCHAR(32) NOT NULL DEFAULT 'confirmed'
                        CHECK (status IN ('confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned')),
    address_snapshot    JSONB NOT NULL,
    subtotal_mrp        INT NOT NULL,
    bag_discount        INT NOT NULL,
    coupon_discount     INT NOT NULL DEFAULT 0,
    delivery_fee        INT NOT NULL DEFAULT 0,
    total_amount        INT NOT NULL,
    coupon_code         VARCHAR(40),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    id                  SERIAL PRIMARY KEY,
    order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id          INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    variant_id          INT REFERENCES product_variants(id) ON DELETE SET NULL,
    title_snapshot      VARCHAR(255) NOT NULL,
    color_snapshot      VARCHAR(64) NOT NULL,
    size_label          VARCHAR(16) NOT NULL,
    image_snapshot      TEXT,
    unit_price          INT NOT NULL,
    mrp                 INT NOT NULL,
    quantity            INT NOT NULL
);

-- 11. Reviews & Homepage Banners
CREATE TABLE reviews (
    id              SERIAL PRIMARY KEY,
    product_id      INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_name       VARCHAR(100) NOT NULL,
    rating          INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title           VARCHAR(160),
    body            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_product ON reviews(product_id, created_at DESC);

CREATE TABLE banners (
    id              SERIAL PRIMARY KEY,
    gender          VARCHAR(16) NOT NULL CHECK (gender IN ('men', 'women', 'all')),
    placement       VARCHAR(32) NOT NULL CHECK (placement IN ('hero_carousel', 'promo_grid', 'offers_page')),
    title           VARCHAR(160) NOT NULL,
    subtitle        VARCHAR(160),
    badge           VARCHAR(64),
    image_url       TEXT NOT NULL,
    target_url      TEXT NOT NULL,
    sort_order      INT NOT NULL DEFAULT 0,
    active          BOOLEAN NOT NULL DEFAULT TRUE
);
```

---

## 3. Notes on Server-Side Filtering, Sorting & Pagination

- **Faceted Filtering (`GET /api/products`):** Query parameters `gender`, `category`, `brand`, `fit`, `pattern`, `size`, `color`, `offer`, `min_price`, `max_price`, `min_discount`, `min_rating`, `q` map cleanly to indexed SQLAlchemy filters (`size` & `color` filter via `EXISTS` subquery on `product_variants`/`product_sizes`).
- **Sorting:**
  - `popular` → `popularity_score DESC, rating_count DESC`
  - `bestseller` → `is_bestseller DESC, popularity_score DESC`
  - `new` → `is_new_arrival DESC, created_at DESC`
  - `price_desc` → `selling_price DESC`
  - `price_asc` → `selling_price ASC`
- **Pagination:** `page` (1-indexed) + `limit` (default `12`, max `48`) returning `{ items, total, page, limit, total_pages, facets }`.
- **Pricing Rule (Free Delivery):** Subtotal `< ₹999` adds `delivery_fee = ₹30`; `>= ₹999` is `FREE (₹0)`.
