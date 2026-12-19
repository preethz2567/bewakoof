-- V2__create_catalog_cart_wishlist.sql
-- MySQL 8 schema for Bewakoof Rebuilt (utf8mb4, DECIMAL(10,2) prices, FKs, indexes)

CREATE TABLE categories (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug            VARCHAR(100) NOT NULL,
    name            VARCHAR(120) NOT NULL,
    gender_scope    VARCHAR(16)  NOT NULL DEFAULT 'unisex',
    image_url       VARCHAR(500),
    sort_order      INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_categories_slug UNIQUE (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug                VARCHAR(200)   NOT NULL,
    title               VARCHAR(255)   NOT NULL,
    brand               VARCHAR(120)   NOT NULL,
    collaboration       VARCHAR(120),
    gender              VARCHAR(16)    NOT NULL,
    category_id         BIGINT         NOT NULL,
    fit                 VARCHAR(64),
    pattern             VARCHAR(64),
    fabric_tag          VARCHAR(80),
    description         TEXT,
    care_notes          TEXT,
    highlights          JSON,
    selling_price       DECIMAL(10,2)  NOT NULL,
    mrp                 DECIMAL(10,2)  NOT NULL,
    discount_percent    INT            NOT NULL DEFAULT 0,
    rating_avg          DECIMAL(2,1)   NOT NULL DEFAULT 0.0,
    rating_count        INT            NOT NULL DEFAULT 0,
    is_bestseller       BOOLEAN        NOT NULL DEFAULT FALSE,
    is_new_arrival      BOOLEAN        NOT NULL DEFAULT FALSE,
    popularity_score    INT            NOT NULL DEFAULT 0,
    ships_in_label      VARCHAR(64)    NOT NULL DEFAULT 'Ships in 1-2 days',
    created_at          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_products_slug UNIQUE (slug),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_gender_price ON products(gender, selling_price);
CREATE INDEX idx_products_popularity ON products(popularity_score DESC);

CREATE TABLE product_images (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id      BIGINT       NOT NULL,
    url             VARCHAR(500) NOT NULL,
    alt             VARCHAR(255) NOT NULL DEFAULT '',
    sort_order      INT          NOT NULL DEFAULT 0,
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_product_images_product_id ON product_images(product_id);

CREATE TABLE product_variants (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id      BIGINT        NOT NULL,
    sku             VARCHAR(80)   NOT NULL,
    color_name      VARCHAR(64)   NOT NULL,
    color_hex       CHAR(7)       NOT NULL DEFAULT '#000000',
    size_label      VARCHAR(16)   NOT NULL,
    stock_qty       INT           NOT NULL DEFAULT 25,
    price_override  DECIMAL(10,2),
    is_default      BOOLEAN       NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_product_variants_sku UNIQUE (sku),
    CONSTRAINT uq_product_variants_combo UNIQUE (product_id, color_name, size_label),
    CONSTRAINT fk_product_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_variants_size_label ON product_variants(size_label);

CREATE TABLE carts (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id      VARCHAR(128) NOT NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_carts_session_id UNIQUE (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart_items (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id         BIGINT    NOT NULL,
    variant_id      BIGINT    NOT NULL,
    quantity        INT       NOT NULL DEFAULT 1,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_cart_items_cart_variant UNIQUE (cart_id, variant_id),
    CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);

CREATE TABLE wishlist_items (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id      VARCHAR(128) NOT NULL,
    product_id      BIGINT       NOT NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_wishlist_session_product UNIQUE (session_id, product_id),
    CONSTRAINT fk_wishlist_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_wishlist_items_product_id ON wishlist_items(product_id);
