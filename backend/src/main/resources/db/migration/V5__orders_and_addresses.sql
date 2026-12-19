-- V5__orders_and_addresses.sql
-- Saved addresses and orders with 5-stage tracking timestamps

CREATE TABLE addresses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT       NOT NULL,
    full_name       VARCHAR(120) NOT NULL,
    phone           VARCHAR(20)  NOT NULL,
    pincode         CHAR(6)      NOT NULL,
    line1           VARCHAR(255) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    address_type    VARCHAR(24)  NOT NULL DEFAULT 'Home',
    is_default      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_addresses_user_id ON addresses(user_id);

CREATE TABLE orders (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number         VARCHAR(32)    NOT NULL,
    user_id              BIGINT         NOT NULL,
    status               VARCHAR(32)    NOT NULL DEFAULT 'PLACED',
    address_snapshot     JSON           NOT NULL,
    total_mrp            DECIMAL(10,2)  NOT NULL,
    bag_discount         DECIMAL(10,2)  NOT NULL,
    delivery_fee         DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
    total_amount         DECIMAL(10,2)  NOT NULL,
    placed_at            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    packed_at            TIMESTAMP      NULL,
    shipped_at           TIMESTAMP      NULL,
    out_for_delivery_at  TIMESTAMP      NULL,
    delivered_at         TIMESTAMP      NULL,
    created_at           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_orders_number UNIQUE (order_number),
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_orders_user_id ON orders(user_id);

CREATE TABLE order_items (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id             BIGINT         NOT NULL,
    product_id           BIGINT         NOT NULL,
    variant_id           BIGINT         NULL,
    title_snapshot       VARCHAR(255)   NOT NULL,
    brand_snapshot       VARCHAR(120)   NOT NULL,
    color_snapshot       VARCHAR(64)    NOT NULL,
    color_hex_snapshot   CHAR(7)        NOT NULL DEFAULT '#000000',
    size_label           VARCHAR(16)    NOT NULL,
    image_snapshot       VARCHAR(500)   NULL,
    unit_price           DECIMAL(10,2)  NOT NULL,
    mrp                  DECIMAL(10,2)  NOT NULL,
    quantity             INT            NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
