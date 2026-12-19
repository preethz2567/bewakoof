-- V4__add_users_and_user_cart_wishlist.sql
-- Users table + optional user_id ownership on carts and wishlist_items

CREATE TABLE users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(120) NOT NULL,
    phone           VARCHAR(20),
    role            VARCHAR(32)  NOT NULL DEFAULT 'USER',
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE carts
    MODIFY COLUMN session_id VARCHAR(128) NULL,
    ADD COLUMN user_id BIGINT NULL AFTER session_id,
    ADD CONSTRAINT uq_carts_user_id UNIQUE (user_id),
    ADD CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE wishlist_items
    MODIFY COLUMN session_id VARCHAR(128) NULL,
    ADD COLUMN user_id BIGINT NULL AFTER session_id,
    ADD CONSTRAINT uq_wishlist_user_product UNIQUE (user_id, product_id),
    ADD CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
