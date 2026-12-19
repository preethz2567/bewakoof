-- V7__styling_engine_schema.sql
-- Add styling engine columns (slot, normalized fit, occasion), colors table,
-- product_variants.color_id FK, and product_style_tags table.

-- 1. Add slot and occasion to products, and normalize existing fit values
ALTER TABLE products
    ADD COLUMN slot VARCHAR(16) NULL AFTER category_id,
    ADD COLUMN occasion VARCHAR(16) NULL AFTER fit;

UPDATE products
SET fit = CASE
    WHEN LOWER(fit) LIKE '%oversized%' OR LOWER(fit) LIKE '%boyfriend%' OR LOWER(fit) LIKE '%baggy%' OR LOWER(fit) LIKE '%boxy%' THEN 'OVERSIZED'
    WHEN LOWER(fit) LIKE '%slim%' THEN 'SLIM'
    WHEN LOWER(fit) LIKE '%relaxed%' OR LOWER(fit) LIKE '%straight%' THEN 'RELAXED'
    ELSE 'REGULAR'
END;

ALTER TABLE products
    MODIFY COLUMN fit VARCHAR(16) NULL,
    ADD CONSTRAINT chk_products_slot CHECK (slot IN ('TOP', 'BOTTOM', 'LAYER', 'ACCESSORY', 'FOOTWEAR')),
    ADD CONSTRAINT chk_products_fit CHECK (fit IN ('OVERSIZED', 'REGULAR', 'RELAXED', 'SLIM')),
    ADD CONSTRAINT chk_products_occasion CHECK (occasion IN ('CASUAL', 'STREET', 'SMART', 'SPORT'));

CREATE INDEX idx_products_slot ON products(slot);
CREATE INDEX idx_products_occasion ON products(occasion);

-- 2. Create colors table with HSL & neutral metadata
CREATE TABLE colors (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(64) NOT NULL,
    hex         CHAR(7)     NOT NULL,
    hue         SMALLINT    NOT NULL,
    saturation  TINYINT     NOT NULL,
    lightness   TINYINT     NOT NULL,
    is_neutral  BOOLEAN     NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_colors_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO colors (name, hex, hue, saturation, lightness, is_neutral) VALUES
('Jet Black',   '#111827', 221, 39, 11, TRUE),
('White',       '#F8FAFC', 210, 40, 98, TRUE),
('Dark Shadow', '#4B5563', 215, 14, 34, TRUE),
('Beige',       '#E7D8C9',  30, 38, 85, TRUE),
('Brown',       '#78350F',  22, 78, 26, TRUE),
('Navy Blue',   '#1E3A8A', 224, 64, 33, FALSE),
('Olive',       '#3F6212',  86, 69, 23, FALSE),
('Pine Green',  '#166534', 143, 64, 24, FALSE),
('Lavender',    '#C4B5FD', 255, 95, 85, FALSE),
('Mustard',     '#EAB308',  45, 93, 47, FALSE),
('Crimson Red', '#B91C1C',   0, 74, 42, FALSE),
('Sky Blue',    '#38BDF8', 198, 93, 60, FALSE);

-- 3. Map every product_variants row to colors.id
ALTER TABLE product_variants
    ADD COLUMN color_id BIGINT NULL AFTER color_name;

UPDATE product_variants pv
JOIN colors c ON LOWER(pv.color_name) = LOWER(c.name)
SET pv.color_id = c.id;

ALTER TABLE product_variants
    MODIFY COLUMN color_id BIGINT NOT NULL,
    ADD CONSTRAINT fk_product_variants_color FOREIGN KEY (color_id) REFERENCES colors(id) ON DELETE RESTRICT;

CREATE INDEX idx_product_variants_color_id ON product_variants(color_id);

-- 4. Create product_style_tags table
CREATE TABLE product_style_tags (
    product_id  BIGINT      NOT NULL,
    tag         VARCHAR(64) NOT NULL,
    PRIMARY KEY (product_id, tag),
    CONSTRAINT fk_product_style_tags_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_product_style_tags_tag ON product_style_tags(tag);
