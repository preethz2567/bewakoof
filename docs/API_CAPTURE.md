# Observed API & Network Capture

Every first-party XHR/fetch call observed across all 12 REA `capture_browser_scenario` runs on `https://www.bewakoof.com/`.  
**Note on response bodies:** REA's response-body capture returned exact JSON for small payloads (`cart/count`, `v1/user-analytics/seg`, GoKwik configs). Large payloads (`v1/app-objects`: **191,065 bytes**) exceeded the 16 KiB per-body cap, and responses from steps immediately followed by navigation were evicted by Chromium before reading. Those shapes are explicitly marked **inferred from rendered UI & query params**.

---

## 1. Common First-Party Request Headers Observed
Seen on `cart-prod.bewakoof.com` / `api-prod.bewakoof.com`:
- `ab-id`, `x-ab-id`
- `api-token` *(redacted / session token)*
- `client-device-token`, `x-client-device-token`
- `preferred-location`
- `x-origin-host`
- `x-tmrw-trace-id`, `x-tmrw-request-trace-id`
- `content-type`, `accept`, `accept-language`, `referer`, `user-agent`

---

## 2. First-Party Bewakoof API Endpoints

### CMS & Configuration (`api-prod.bewakoof.com`)

| Method | Status | URL Pattern | Query Params | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| `GET` | 200 | `/v1/app-objects` | `dt`, `objects` (JSON map of keys) | Hydrates menus, footer, loyalty config, flash sales, dynamic homepages (`campaign/mens-home-new-dynamic`, `campaign/womens-home-new-dynamic`, `campaign/mens-home-dynamic`, `desktop_header_menu_v1`, `footer_links`, `footer_content`, `pdp_attributes`, `flash_sale`, `loyalty_program_v3`, `mobile_covers`, etc.) |

**Observed Body Status:** `unavailable` (191,065 bytes > 16,384-byte limit).  
**Inferred Response Shape:**
```json
{
  "desktop_header_menu_v1": { "...": "nav sections & links" },
  "footer_content": { "...": "footer columns, trust badges, SEO links" },
  "campaign/mens-home-new-dynamic": { "widgets": [ { "type": "banner|carousel|product_widget", "data": "..." } ] },
  "flash_sale": { "enabled": false }
}
```

### Catalog, Carousels & Recommendations (`api-prod.bewakoof.com`)

| Method | Status | URL Pattern | Query Params | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| `GET` | 200 | `/v2/collection/widgets` | `ignoreLoader`, `module`, `filter` (JSON e.g. `{"gender":["men","unisex"]}`), `limit`, `view_more`, `view_more_link`, `url`, `sort` | Homepage & carousel product shelves (`bestseller`, `new-arrivals`, `men-sweaters`) |
| `GET` | 200 | `/v2/product/{productId}/recommendations` | `offset`, `limit`, `page`, `rv_ids`, `shopping_feed`, `type` (`similar_products`), `source` (`pdp`), `dt` | PDP "Similar Products" carousel |
| `GET` | 200 | `/v2/product/recommendation_list` | `productIds`, `discardProductIds`, `source` (`pdp`) | PDP cross-sell / frequently-bought-together list |
| `GET` | 200 | `/v1/rr/product/{productId}/review` | `from`, `size`, `aggregations` (`true`) | PDP ratings histogram & paginated reviews |

**Observed Body Status:** Not captured (navigated away / prior scenario without `response_body: true`).  
**Inferred Shapes (from rendered `ProductCard` & PDP UI):**
```json
// GET /v2/collection/widgets (inferred)
{
  "products": [
    {
      "id": 629620,
      "slug": "mens-white-better-better-graphic-printed-oversized-t-shirt",
      "brand": "Bewakoof®",
      "title": "Men's White Better & Better Graphic Printed Oversized T-shirt",
      "price": 699,
      "mrp": 1299,
      "discount_percent": 46,
      "rating": 4.7,
      "fit": "OVERSIZED FIT",
      "color_variant_count": 1,
      "images": ["https://images.bewakoof.com/..."],
      "offer_tag": "Buy 2 for 1199"
    }
  ],
  "view_more_link": "/bestseller?gender=men_unisex"
}
```
```json
// GET /v1/rr/product/{id}/review (inferred)
{
  "rating": 4.7,
  "count": 615,
  "aggregations": { "5": 420, "4": 130, "3": 40, "2": 15, "1": 10 },
  "reviews": [ { "id": "r1", "author": "User", "rating": 5, "comment": "...", "created_at": "..." } ]
}
```

### User & Segmentation (`api-prod.bewakoof.com`)

| Method | Status | URL Pattern | Query Params | Body Status |
| :--- | :---: | :--- | :--- | :--- |
| `GET` | 200 | `/v2/user/me/profile` | *(none)* | Not captured |
| `GET` | 404 | `/v1/user-analytics/seg` | *(none)* | **Captured (140 B)** |

**Captured Response (`GET /v1/user-analytics/seg`, 404):**
```json
{
  "message": "User analytics profile 9feb1e80-fb69-11f1-b8ae-239214ee0f75 not found for tenant bewakoof",
  "error": "Not Found",
  "statusCode": 404
}
```

### Cart Service (`cart-prod.bewakoof.com`)

| Method | Status | URL Pattern | Query Params | Body Status |
| :--- | :---: | :--- | :--- | :--- |
| `GET` | 200 | `/cart/count` | `running-out-of-stock` (`true`) | **Captured (154 B)** |
| `GET` | 200 | `/cart/` | *(none)* | Not captured |
| `POST` | 201 | `/cart/item/add` | *(none)* | Not captured (triggered by `add to bag`) |
| `GET` | 200 | `/cart/rate-slab` | *(none)* | Not captured |
| `GET` | 200 | `/cart/flash-sale-timer` | *(none)* | Not captured |
| `GET` | 200/404 | `/cart/abandoned` | *(none)* | Unavailable (navigated away) |

**Captured Response (`GET /cart/count?running-out-of-stock=true`, 200):**
```json
{
  "totalCount": 0,
  "variantCount": 0,
  "preferredLocation": {
    "countryCode": "IN",
    "pinCode": null,
    "updatedAt": "2026-12-19T04:01:14.552Z"
  },
  "runningOutOfStock": false
}
```

**Inferred Shape (`GET /cart/` from `/cart` UI):**
```json
{
  "item_count": 1,
  "free_delivery_threshold": 999,
  "amount_needed_for_free_delivery": 300,
  "items": [
    {
      "id": "line_1",
      "product_id": 629620,
      "size": "M",
      "quantity": 1,
      "unit_price": 699,
      "mrp": 1299,
      "savings": 600,
      "ships_in": "1-2 days"
    }
  ],
  "offers": [{ "code": "SWAGAT", "title": "Flat ₹200 OFF on orders above ₹1499" }],
  "summary": { "total_mrp": 1299, "bag_discount": 600, "delivery_fee": 30, "total": 729 }
}
```

### Discounts & Offers Engine (`polaris-prod.bewakoof.com`)

| Method | Status | URL Pattern | Query Params | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| `GET` | 200 | `/discount/product/{productId}` | `cart` (`true`) | Returns applicable coupons (`SWAGAT`), auto-applied combos (`Buy 2 for 1199`), and `best_price` (`₹600`) |

**Observed Body Status:** Not captured.  
**Inferred Shape:**
```json
{
  "best_price": 600,
  "offers": [
    { "type": "coupon", "code": "SWAGAT", "min_order": 1499, "savings": 93, "description": "Flat ₹200 OFF on orders above ₹1499" },
    { "type": "combo", "title": "Buy 2 for 1199", "savings": 124, "auto_applied": true }
  ]
}
```

### Next.js Data Routes (`www.bewakoof.com`)
- `GET 200 /_next/data/IVtBobTJnKpNYkAUzXPZf/cart.json` (Next.js Pages Router client transition payload)
- `GET 200 /_next/static/css/*.css`

---

## 3. Notable Third-Party XHR/Fetch Calls Observed

| Origin / Endpoint | Method | Status | Role |
| :--- | :---: | :---: | :--- |
| `https://gkx.gokwik.co/kp/api/v1/fp/cnfgs` | `GET` | 200 | GoKwik/KwikPass config (`captured`, 210 B) |
| `https://api2.branch.io/...` | `POST` | 200 | Deep-link / identity attribution (`captured`, 275 B) |
| `https://firebaseinstallations.googleapis.com/.../installations` | `POST` | 200 | Firebase app installation |
| `https://firebaseremoteconfig.googleapis.com/.../fireperf:fetch` | `POST` | 200 | Firebase Performance remote config |
| `https://analytics.bewakoof.com/tags/web?d=<json>` | `GET` | 200 | First-party telemetry & GrowthBook experiment impressions |
| `https://www.google-analytics.com/g/collect` | `POST` | 204 | GA4 ecommerce events (`page_view`, `view_item`, `add_to_cart`) |
| `https://www.google.com/ccm/collect` & `/rmkt/collect/935781221/` | `POST` | 200 | Google Ads remarketing |
| `https://trc-events.taboola.com/...` / `https://trc.taboola.com/...` | `GET` | 204 | Taboola engagement pixel |
| `https://api.robylon.ai` / `https://chatbot.robylon.ai` | — | — | Customer support Smart Assistant widget |

*(Note: Full raw query/token strings from ad/tracking beacons are intentionally omitted.)*

---

## 4. Clean REST API Design for Our FastAPI Rebuild

Instead of replicating 3 microservices + third-party ad pixels, expose one cohesive REST API:
- `GET /api/health`
- `GET /api/home?gender=men|women`
- `GET /api/categories?gender=men|women|unisex`
- `GET /api/products` (filters + `sort` + `page`/`limit` + returned `facets`)
- `GET /api/products/{slug}` (variants, sizes, images, highlights, offers, reviews, similar products)
- `GET /api/products/{slug}/reviews` & `POST /api/products/{slug}/reviews` *(optional)*
- `GET /api/offers`
- `GET /api/serviceability?pincode=400001`
- `GET /api/cart` | `POST /api/cart/items` | `PATCH /api/cart/items/{id}` | `DELETE /api/cart/items/{id}` | `POST /api/cart/coupon` | `DELETE /api/cart/coupon` | `GET /api/cart/optimize` *(unique feature!)*
- `POST /api/auth/request-otp` | `POST /api/auth/verify-otp` | `GET /api/auth/me`
- `GET /api/wishlist` | `POST /api/wishlist/{product_id}` | `DELETE /api/wishlist/{product_id}`
- `GET /api/orders` | `POST /api/orders` *(simulated checkout)* | `GET /api/orders/{id}`
- `GET /api/addresses` | `POST /api/addresses` | `DELETE /api/addresses/{id}`
