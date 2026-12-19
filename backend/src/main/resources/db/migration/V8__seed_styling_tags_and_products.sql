-- V8__seed_styling_tags_and_products.sql
-- Populate slot & occasion for products 1..40, seed product_style_tags for all 40,
-- and add 15 more products (41..55) so every slot has >= 8 products across >= 5 colours.

-- 1. Backfill slot and occasion on existing products (1..40)
UPDATE products SET slot = 'TOP', occasion = 'STREET'  WHERE id IN (1, 2, 6, 7, 23, 25);
UPDATE products SET slot = 'TOP', occasion = 'CASUAL'  WHERE id IN (3, 4, 5, 22, 24, 27, 32);
UPDATE products SET slot = 'TOP', occasion = 'SMART'   WHERE id IN (8);
UPDATE products SET slot = 'TOP', occasion = 'SPORT'   WHERE id IN (26, 28);

UPDATE products SET slot = 'LAYER', occasion = 'STREET' WHERE id IN (9, 10, 11, 12, 29, 34);
UPDATE products SET slot = 'LAYER', occasion = 'CASUAL' WHERE id IN (13, 15, 30, 33);
UPDATE products SET slot = 'LAYER', occasion = 'SMART'  WHERE id IN (14, 31);

UPDATE products SET slot = 'BOTTOM', occasion = 'CASUAL' WHERE id IN (16, 21);
UPDATE products SET slot = 'BOTTOM', occasion = 'STREET' WHERE id IN (17, 20);
UPDATE products SET slot = 'BOTTOM', occasion = 'SMART'  WHERE id IN (18);
UPDATE products SET slot = 'BOTTOM', occasion = 'SPORT'  WHERE id IN (19);

UPDATE products SET slot = 'ACCESSORY', occasion = 'STREET' WHERE id IN (35, 36);
UPDATE products SET slot = 'ACCESSORY', occasion = 'CASUAL' WHERE id IN (37);

UPDATE products SET slot = 'FOOTWEAR', occasion = 'STREET' WHERE id IN (38, 39);
UPDATE products SET slot = 'FOOTWEAR', occasion = 'CASUAL' WHERE id IN (40);

-- 2. Tag every existing product (1..40) in product_style_tags
INSERT INTO product_style_tags (product_id, tag) VALUES
(1, 'oversized'), (1, 'graphic'), (1, 'streetwear'),
(2, 'oversized'), (2, 'graphic'), (2, 'streetwear'),
(3, 'oversized'), (3, 'plain'), (3, 'minimal'),
(4, 'graphic'), (4, 'casual'),
(5, 'graphic'), (5, 'vintage'), (5, 'casual'),
(6, 'oversized'), (6, 'vintage'), (6, 'streetwear'),
(7, 'oversized'), (7, 'graphic'), (7, 'streetwear'),
(8, 'plain'), (8, 'minimal'), (8, 'smart'),
(9, 'oversized'), (9, 'plain'), (9, 'cozy'),
(10, 'oversized'), (10, 'plain'), (10, 'streetwear'),
(11, 'oversized'), (11, 'graphic'), (11, 'streetwear'),
(12, 'vintage'), (12, 'streetwear'), (12, 'cozy'),
(13, 'minimal'), (13, 'cozy'), (13, 'casual'),
(14, 'minimal'), (14, 'cozy'), (14, 'smart'),
(15, 'plain'), (15, 'minimal'), (15, 'athleisure'),
(16, 'oversized'), (16, 'plain'), (16, 'athleisure'),
(17, 'utility'), (17, 'streetwear'),
(18, 'denim'), (18, 'minimal'), (18, 'smart'),
(19, 'plain'), (19, 'athleisure'), (19, 'sporty'),
(20, 'oversized'), (20, 'utility'), (20, 'streetwear'),
(21, 'plain'), (21, 'minimal'), (21, 'casual'),
(22, 'oversized'), (22, 'graphic'), (22, 'casual'),
(23, 'oversized'), (23, 'graphic'), (23, 'streetwear'),
(24, 'oversized'), (24, 'graphic'), (24, 'casual'),
(25, 'oversized'), (25, 'graphic'), (25, 'streetwear'),
(26, 'plain'), (26, 'minimal'), (26, 'athleisure'),
(27, 'oversized'), (27, 'plain'), (27, 'minimal'),
(28, 'graphic'), (28, 'athleisure'), (28, 'sporty'),
(29, 'oversized'), (29, 'graphic'), (29, 'streetwear'),
(30, 'oversized'), (30, 'graphic'), (30, 'cozy'),
(31, 'vintage'), (31, 'cozy'), (31, 'smart'),
(32, 'plain'), (32, 'minimal'), (32, 'casual'),
(33, 'plain'), (33, 'athleisure'), (33, 'cozy'),
(34, 'graphic'), (34, 'streetwear'), (34, 'cozy'),
(35, 'minimal'), (35, 'streetwear'),
(36, 'graphic'), (36, 'streetwear'),
(37, 'vintage'), (37, 'casual'),
(38, 'minimal'), (38, 'streetwear'),
(39, 'vintage'), (39, 'streetwear'),
(40, 'graphic'), (40, 'casual');

-- 3. Seed 15 additional products (41..55) across BOTTOM (+4), ACCESSORY (+6), FOOTWEAR (+5)
INSERT INTO products (id, slug, title, brand, collaboration, gender, category_id, slot, fit, occasion, pattern, fabric_tag, description, care_notes, highlights, selling_price, mrp, discount_percent, rating_avg, rating_count, is_bestseller, is_new_arrival, popularity_score, ships_in_label) VALUES
(41, 'womens-beige-oversized-cargo-joggers', 'Women''s Beige Oversized Cargo Joggers', 'Bewakoof®', NULL, 'women', 5, 'BOTTOM', 'OVERSIZED', 'STREET', 'Solid', 'Twill Cotton', 'Utility cargo joggers tailored for effortless everyday streetwear.', 'Machine wash cold. Dry in shade.', '{"Fit":"Oversized Fit","Pattern":"Solid","Fabric":"Twill Cotton"}', 1099.00, 2199.00, 50, 4.6, 210, TRUE, TRUE, 910, 'Ships in 1-2 days'),
(42, 'womens-olive-super-loose-cargo-pants', 'Women''s Olive Green Super Loose Cargo Pants', 'Bewakoof®', NULL, 'women', 5, 'BOTTOM', 'OVERSIZED', 'STREET', 'Solid', 'Heavy Cotton Twill', 'Relaxed baggy cargo pants with deep side pockets.', 'Machine wash cold. Dry in shade.', '{"Fit":"Oversized Fit","Pattern":"Solid","Fabric":"Heavy Cotton Twill"}', 1199.00, 2399.00, 50, 4.7, 185, FALSE, TRUE, 880, 'Ships in 1-2 days'),
(43, 'womens-navy-baggy-straight-jeans', 'Women''s Navy Baggy Straight Fit Denim Jeans', 'Bewakoof®', NULL, 'women', 5, 'BOTTOM', 'RELAXED', 'SMART', 'Solid', 'Cotton Denim', 'Classic high-rise straight-leg denim in deep navy.', 'Machine wash cold separately.', '{"Fit":"Relaxed Fit","Pattern":"Solid","Fabric":"Cotton Denim"}', 1299.00, 2599.00, 50, 4.5, 165, FALSE, FALSE, 845, 'Ships in 1-2 days'),
(44, 'womens-crimson-athleisure-track-pants', 'Women''s Crimson Red Athleisure Track Pants', 'Bewakoof Air® 1.0', NULL, 'women', 5, 'BOTTOM', 'SLIM', 'SPORT', 'Solid', 'Interlock Knit', 'Lightweight breathable track pants built for movement.', 'Machine wash cold.', '{"Fit":"Slim Fit","Pattern":"Solid","Fabric":"Interlock Knit"}', 799.00, 1599.00, 50, 4.5, 140, FALSE, TRUE, 820, 'Ships in 1-2 days'),

(45, 'unisex-olive-canvas-tote-bag', 'Unisex Olive Everyday Heavy Canvas Tote Bag', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'CASUAL', 'Solid', '16oz Heavy Canvas', 'Roomy everyday tote with reinforced shoulder straps.', 'Spot clean only.', '{"Fit":"Regular","Pattern":"Solid","Fabric":"16oz Heavy Canvas"}', 499.00, 999.00, 50, 4.6, 225, TRUE, TRUE, 875, 'Ships in 1-2 days'),
(46, 'unisex-beige-minimal-bucket-hat', 'Unisex Beige Minimalist Twill Bucket Hat', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'STREET', 'Solid', 'Brushed Cotton Twill', 'Structured street-ready bucket hat in neutral beige.', 'Hand wash cold.', '{"Fit":"Regular","Pattern":"Solid","Fabric":"Brushed Cotton Twill"}', 449.00, 899.00, 50, 4.5, 150, FALSE, TRUE, 830, 'Ships in 1-2 days'),
(47, 'unisex-navy-ribbed-winter-beanie', 'Unisex Navy Blue Ribbed Knit Winter Beanie', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'CASUAL', 'Textured', 'Soft Acrylic Knit', 'Warm ribbed cuff beanie for winter layering.', 'Hand wash cold.', '{"Fit":"Regular","Pattern":"Textured","Fabric":"Soft Acrylic Knit"}', 399.00, 799.00, 50, 4.6, 175, FALSE, FALSE, 810, 'Ships in 1-2 days'),
(48, 'unisex-white-retro-crew-socks-pack', 'Unisex White Retro Striped Crew Socks (Pack of 3)', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'SPORT', 'Striped', 'Combed Cotton Blend', 'Cushioned athletic crew socks with classic stripes.', 'Machine wash warm.', '{"Fit":"Regular","Pattern":"Striped","Fabric":"Combed Cotton Blend"}', 349.00, 699.00, 50, 4.7, 310, TRUE, FALSE, 890, 'Ships in 1-2 days'),
(49, 'unisex-brown-woven-utility-belt', 'Unisex Brown Woven Webbing Utility Belt', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'SMART', 'Solid', 'Heavy Nylon Webbing', 'Durable matte-buckle belt for cargos and chinos.', 'Wipe clean.', '{"Fit":"Regular","Pattern":"Solid","Fabric":"Heavy Nylon Webbing"}', 499.00, 999.00, 50, 4.4, 120, FALSE, FALSE, 770, 'Ships in 1-2 days'),
(50, 'unisex-mustard-street-backpack', 'Unisex Mustard Yellow Everyday Street Backpack', 'Bewakoof®', NULL, 'unisex', 6, 'ACCESSORY', 'REGULAR', 'STREET', 'Color Block', 'Water-Resistant Poly', '18L laptop-ready backpack with padded straps.', 'Wipe with damp cloth.', '{"Fit":"Regular","Pattern":"Color Block","Fabric":"Water-Resistant Poly"}', 1199.00, 2399.00, 50, 4.6, 195, FALSE, TRUE, 860, 'Ships in 1-2 days'),

(51, 'unisex-white-court-low-sneakers', 'Unisex White Classic Court Low-Top Sneakers', 'Bewakoof®', NULL, 'unisex', 6, 'FOOTWEAR', 'REGULAR', 'SMART', 'Solid', 'Vegan Leather & TPR', 'Clean minimalist court sneakers that pair with everything.', 'Wipe with damp cloth.', '{"Fit":"Regular","Pattern":"Solid","Fabric":"Vegan Leather & TPR"}', 1999.00, 4499.00, 56, 4.7, 340, TRUE, TRUE, 940, 'Ships in 1-2 days'),
(52, 'unisex-olive-suede-street-runners', 'Unisex Olive Green Retro Suede Street Runners', 'Bewakoof®', NULL, 'unisex', 6, 'FOOTWEAR', 'REGULAR', 'STREET', 'Color Block', 'Suede & Phylon Sole', 'Cushioned retro running silhouette in earthy olive.', 'Brush gently.', '{"Fit":"Regular","Pattern":"Color Block","Fabric":"Suede & Phylon Sole"}', 2299.00, 4999.00, 54, 4.6, 215, FALSE, TRUE, 895, 'Ships in 1-2 days'),
(53, 'unisex-beige-eva-comfort-clogs', 'Unisex Beige Ultra-Light EVA Comfort Clogs', 'Bewakoof Air® 1.0', NULL, 'unisex', 6, 'FOOTWEAR', 'RELAXED', 'CASUAL', 'Solid', 'Molded EVA Foam', 'Slip-on contoured clogs for all-day indoor and street wear.', 'Rinse with water.', '{"Fit":"Relaxed Fit","Pattern":"Solid","Fabric":"Molded EVA Foam"}', 799.00, 1599.00, 50, 4.5, 280, TRUE, FALSE, 870, 'Ships in 1-2 days'),
(54, 'unisex-crimson-high-top-canvas', 'Unisex Crimson Red Vintage High-Top Sneakers', 'Bewakoof®', NULL, 'unisex', 6, 'FOOTWEAR', 'REGULAR', 'STREET', 'Solid', 'Heavy Canvas & Rubber', 'Old-school high-top canvas kicks with contrast sole.', 'Spot clean.', '{"Fit":"Regular","Pattern":"Solid","Fabric":"Heavy Canvas & Rubber"}', 1799.00, 3999.00, 55, 4.6, 165, FALSE, TRUE, 855, 'Ships in 1-2 days'),
(55, 'unisex-dark-shadow-knit-trainers', 'Unisex Dark Shadow Breathable Knit Trainers', 'Bewakoof Air® 1.0', NULL, 'unisex', 6, 'FOOTWEAR', 'SLIM', 'SPORT', 'Textured', 'Flyknit & EVA', 'Lightweight sock-fit knit trainers for daily training.', 'Hand wash air dry.', '{"Fit":"Slim Fit","Pattern":"Textured","Fabric":"Flyknit & EVA"}', 1899.00, 4299.00, 56, 4.5, 190, FALSE, TRUE, 865, 'Ships in 1-2 days');

-- 4. Product images for 41..55 (real Bewakoof CDN images)
INSERT INTO product_images (product_id, url, alt, sort_order) VALUES
(41, 'https://images.bewakoof.com/t320/women-s-beige-oversized-cargo-joggers-609813-1751010526-1.jpg', 'Women''s Beige Oversized Cargo Joggers - Front', 1),
(42, 'https://images.bewakoof.com/t320/women-s-green-oversized-joggers-646700-1764659406-1.jpg', 'Women''s Olive Green Super Loose Cargo Pants - Front', 1),
(43, 'https://images.bewakoof.com/t320/women-s-blue-super-loose-fit-joggers-624667-1764334495-1.jpg', 'Women''s Navy Baggy Straight Fit Denim Jeans - Front', 1),
(44, 'https://images.bewakoof.com/t320/women-s-chocolate-brown-track-pants-677395-1755859709-1.jpg', 'Women''s Crimson Red Athleisure Track Pants - Front', 1),
(45, 'https://images.bewakoof.com/t320/1006484_2026-12-03t12-52-21_1.jpg', 'Unisex Olive Everyday Heavy Canvas Tote Bag - Front', 1),
(46, 'https://images.bewakoof.com/t320/1006485_2026-09-07t03-32-15_1.jpg', 'Unisex Beige Minimalist Twill Bucket Hat - Front', 1),
(47, 'https://images.bewakoof.com/t320/1006827_2026-04-07t09-49-42_1.jpg', 'Unisex Navy Blue Ribbed Knit Winter Beanie - Front', 1),
(48, 'https://images.bewakoof.com/t320/1006836_2026-04-07t09-55-31_1.jpg', 'Unisex White Retro Striped Crew Socks - Front', 1),
(49, 'https://images.bewakoof.com/t320/1007198_2026-12-04t06-41-07_1.jpg', 'Unisex Brown Woven Webbing Utility Belt - Front', 1),
(50, 'https://images.bewakoof.com/t320/1007244_2026-10-22t09-32-13_1.jpg', 'Unisex Mustard Yellow Everyday Street Backpack - Front', 1),
(51, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-19_1.jpg', 'Unisex White Classic Court Low-Top Sneakers - Front', 1),
(52, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-20_2.jpg', 'Unisex Olive Green Retro Suede Street Runners - Front', 1),
(53, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-20_3.jpg', 'Unisex Beige Ultra-Light EVA Comfort Clogs - Front', 1),
(54, 'https://images.bewakoof.com/t320/1007245_2026-11-03t09-17-11_1.jpg', 'Unisex Crimson Red Vintage High-Top Sneakers - Front', 1),
(55, 'https://images.bewakoof.com/t320/1007263_2026-10-16t14-22-26_1.jpg', 'Unisex Dark Shadow Breathable Knit Trainers - Front', 1);

-- 5. Variants for 41..55 mapped to colors table
INSERT INTO product_variants (product_id, sku, color_name, color_id, color_hex, size_label, stock_qty, is_default)
SELECT 41, 'BWK-041-BEI-S',  'Beige', id, hex, 'S',  20, FALSE FROM colors WHERE name='Beige' UNION ALL
SELECT 41, 'BWK-041-BEI-M',  'Beige', id, hex, 'M',  25, TRUE  FROM colors WHERE name='Beige' UNION ALL
SELECT 41, 'BWK-041-BEI-L',  'Beige', id, hex, 'L',  22, FALSE FROM colors WHERE name='Beige' UNION ALL
SELECT 42, 'BWK-042-OLI-S',  'Olive', id, hex, 'S',  18, FALSE FROM colors WHERE name='Olive' UNION ALL
SELECT 42, 'BWK-042-OLI-M',  'Olive', id, hex, 'M',  24, TRUE  FROM colors WHERE name='Olive' UNION ALL
SELECT 42, 'BWK-042-OLI-L',  'Olive', id, hex, 'L',  20, FALSE FROM colors WHERE name='Olive' UNION ALL
SELECT 43, 'BWK-043-NAV-S',  'Navy Blue', id, hex, 'S', 15, FALSE FROM colors WHERE name='Navy Blue' UNION ALL
SELECT 43, 'BWK-043-NAV-M',  'Navy Blue', id, hex, 'M', 22, TRUE  FROM colors WHERE name='Navy Blue' UNION ALL
SELECT 43, 'BWK-043-NAV-L',  'Navy Blue', id, hex, 'L', 18, FALSE FROM colors WHERE name='Navy Blue' UNION ALL
SELECT 44, 'BWK-044-RED-S',  'Crimson Red', id, hex, 'S', 16, FALSE FROM colors WHERE name='Crimson Red' UNION ALL
SELECT 44, 'BWK-044-RED-M',  'Crimson Red', id, hex, 'M', 20, TRUE  FROM colors WHERE name='Crimson Red' UNION ALL
SELECT 44, 'BWK-044-RED-L',  'Crimson Red', id, hex, 'L', 14, FALSE FROM colors WHERE name='Crimson Red' UNION ALL
SELECT 45, 'BWK-045-OLI-OS', 'Olive', id, hex, 'One Size', 30, TRUE FROM colors WHERE name='Olive' UNION ALL
SELECT 46, 'BWK-046-BEI-OS', 'Beige', id, hex, 'One Size', 28, TRUE FROM colors WHERE name='Beige' UNION ALL
SELECT 47, 'BWK-047-NAV-OS', 'Navy Blue', id, hex, 'One Size', 35, TRUE FROM colors WHERE name='Navy Blue' UNION ALL
SELECT 48, 'BWK-048-WHI-OS', 'White', id, hex, 'One Size', 40, TRUE FROM colors WHERE name='White' UNION ALL
SELECT 49, 'BWK-049-BRO-OS', 'Brown', id, hex, 'One Size', 25, TRUE FROM colors WHERE name='Brown' UNION ALL
SELECT 50, 'BWK-050-MUS-OS', 'Mustard', id, hex, 'One Size', 22, TRUE FROM colors WHERE name='Mustard' UNION ALL
SELECT 51, 'BWK-051-WHI-8',  'White', id, hex, 'UK 8', 20, TRUE FROM colors WHERE name='White' UNION ALL
SELECT 51, 'BWK-051-WHI-9',  'White', id, hex, 'UK 9', 18, FALSE FROM colors WHERE name='White' UNION ALL
SELECT 52, 'BWK-052-OLI-8',  'Olive', id, hex, 'UK 8', 16, TRUE FROM colors WHERE name='Olive' UNION ALL
SELECT 52, 'BWK-052-OLI-9',  'Olive', id, hex, 'UK 9', 15, FALSE FROM colors WHERE name='Olive' UNION ALL
SELECT 53, 'BWK-053-BEI-8',  'Beige', id, hex, 'UK 8', 24, TRUE FROM colors WHERE name='Beige' UNION ALL
SELECT 53, 'BWK-053-BEI-9',  'Beige', id, hex, 'UK 9', 20, FALSE FROM colors WHERE name='Beige' UNION ALL
SELECT 54, 'BWK-054-RED-8',  'Crimson Red', id, hex, 'UK 8', 14, TRUE FROM colors WHERE name='Crimson Red' UNION ALL
SELECT 54, 'BWK-054-RED-9',  'Crimson Red', id, hex, 'UK 9', 12, FALSE FROM colors WHERE name='Crimson Red' UNION ALL
SELECT 55, 'BWK-055-DAR-8',  'Dark Shadow', id, hex, 'UK 8', 18, TRUE FROM colors WHERE name='Dark Shadow' UNION ALL
SELECT 55, 'BWK-055-DAR-9',  'Dark Shadow', id, hex, 'UK 9', 16, FALSE FROM colors WHERE name='Dark Shadow';

-- 6. Style tags for 41..55
INSERT INTO product_style_tags (product_id, tag) VALUES
(41, 'oversized'), (41, 'utility'), (41, 'streetwear'),
(42, 'oversized'), (42, 'utility'), (42, 'streetwear'),
(43, 'denim'), (43, 'minimal'), (43, 'smart'),
(44, 'plain'), (44, 'athleisure'), (44, 'sporty'),
(45, 'plain'), (45, 'minimal'), (45, 'utility'),
(46, 'plain'), (46, 'minimal'), (46, 'streetwear'),
(47, 'minimal'), (47, 'cozy'), (47, 'casual'),
(48, 'vintage'), (48, 'athleisure'), (48, 'sporty'),
(49, 'plain'), (49, 'minimal'), (49, 'smart'),
(50, 'streetwear'), (50, 'utility'), (50, 'casual'),
(51, 'plain'), (51, 'minimal'), (51, 'smart'),
(52, 'vintage'), (52, 'streetwear'),
(53, 'plain'), (53, 'minimal'), (53, 'casual'),
(54, 'vintage'), (54, 'streetwear'),
(55, 'minimal'), (55, 'athleisure'), (55, 'sporty');
