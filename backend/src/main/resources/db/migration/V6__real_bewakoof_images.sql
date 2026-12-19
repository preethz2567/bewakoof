-- V6__real_bewakoof_images.sql
-- Replace placeholder SVG image paths with real Bewakoof CDN product & category images

UPDATE categories SET image_url = 'https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-06_1.jpg' WHERE id = 1;
UPDATE categories SET image_url = 'https://images.bewakoof.com/t320/men-s-green-oversized-sweater-644648-1757408064-1.jpg' WHERE id = 2;
UPDATE categories SET image_url = 'https://images.bewakoof.com/t320/men-s-grey-oversized-cargo-warm-joggers-604216-1764596628-1.jpg' WHERE id = 3;
UPDATE categories SET image_url = 'https://images.bewakoof.com/t320/women-s-mellow-rose-pink-awesome-graphic-printed-boyfriend-t-shirt-687587-1758525046-1.jpg' WHERE id = 4;
UPDATE categories SET image_url = 'https://images.bewakoof.com/t320/women-s-green-oversized-joggers-646700-1764659406-1.jpg' WHERE id = 5;
UPDATE categories SET image_url = 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-19_1.jpg' WHERE id = 6;

DELETE FROM product_images WHERE product_id BETWEEN 1 AND 40;

INSERT INTO product_images (product_id, url, alt, sort_order) VALUES
-- 1: Men's White Into The Wild Oversized T-shirt (1080p multi-angle gallery)
(1, 'https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-06_1.jpg', 'Men''s White Into The Wild Oversized T-shirt - Front', 1),
(1, 'https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-07_2.jpg', 'Men''s White Into The Wild Oversized T-shirt - Back', 2),
(1, 'https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-08_3.jpg', 'Men''s White Into The Wild Oversized T-shirt - Side', 3),
(1, 'https://images.bewakoof.com/t1080/1007346_2026-10-29t08-40-09_5.jpg', 'Men''s White Into The Wild Oversized T-shirt - Detail', 4),

-- 2: Men's Jet Black Cosmic Doom Oversized T-shirt
(2, 'https://images.bewakoof.com/t320/men-s-black-explorer-nasa-graphic-printed-oversized-t-shirt-591083-1758612936-1.jpg', 'Men''s Jet Black Oversized T-shirt - Front', 1),
(2, 'https://images.bewakoof.com/t320/men-s-black-oversized-t-shirt-624957-1748936916-1.jpg', 'Men''s Jet Black Oversized T-shirt - Back', 2),

-- 3: Men's Olive Green Solid Heavy Duty Oversized T-shirt
(3, 'https://images.bewakoof.com/t320/men-s-green-oversized-acid-wash-t-shirt-627957-1761746895-1.jpg', 'Men''s Olive Green Heavy Duty Oversized T-shirt - Front', 1),
(3, 'https://images.bewakoof.com/t320/men-s-black-oversized-acid-wash-t-shirt-551812-1761746882-1.jpg', 'Men''s Olive Green Heavy Duty Oversized T-shirt - Detail', 2),

-- 4: Men's Navy Blue Peace Out Astronaut T-shirt
(4, 'https://images.bewakoof.com/t320/men-s-blue-inter-galactic-party-graphic-printed-t-shirt-637158-1742902343-1.jpg', 'Men''s Navy Blue Astronaut T-shirt - Front', 1),
(4, 'https://images.bewakoof.com/t320/men-s-blue-trust-your-ability-typography-t-shirt-295624-1745221264-1.jpg', 'Men''s Navy Blue Astronaut T-shirt - Detail', 2),

-- 5: Men's Caramel Orange Hustle T-shirt
(5, 'https://images.bewakoof.com/t320/men-s-purple-beast-within-graphic-printed-oversized-t-shirt-581488-1736761481-1.jpg', 'Men''s Hustle Typography T-shirt - Front', 1),
(5, 'https://images.bewakoof.com/t320/men-s-blue-rock-n-roll-graphic-printed-t-shirt-608737-1740491636-1.jpg', 'Men''s Hustle Typography T-shirt - Detail', 2),

-- 6: Men's Beige Batik Ombre Oversized T-shirt
(6, 'https://images.bewakoof.com/t320/men-s-white-never-give-up-graphic-printed-oversized-t-shirt-685520-1758890930-1.jpg', 'Men''s Beige Batik Ombre Oversized T-shirt - Front', 1),
(6, 'https://images.bewakoof.com/t320/men-s-white-wander-geometry-t-shirt-391327-1737626648-1.jpg', 'Men''s Beige Batik Ombre Oversized T-shirt - Detail', 2),

-- 7: Men's White Midnight Vigilante Graphic Boxy Fit Shirt
(7, 'https://images.bewakoof.com/t1080/1007399_2026-11-30t12-41-27_1.jpg', 'Men''s White Boxy Fit Shirt - Front', 1),
(7, 'https://images.bewakoof.com/t1080/1007399_2026-11-03t09-12-43_2.jpg', 'Men''s White Boxy Fit Shirt - Back', 2),
(7, 'https://images.bewakoof.com/t1080/1007399_2026-11-03t09-12-44_4.jpg', 'Men''s White Boxy Fit Shirt - Detail', 3),

-- 8: Men's Maroon Classic Pique Polo T-shirt
(8, 'https://images.bewakoof.com/t320/men-s-black-friends-feelings-t-j-graphic-printed-oversized-t-shirt-591318-1753426968-1.jpg', 'Men''s Classic T-shirt - Front', 1),
(8, 'https://images.bewakoof.com/t320/men-s-black-goosebumps-graphic-printed-t-shirt-546564-1742902216-1.jpg', 'Men''s Classic T-shirt - Detail', 2),

-- 9: Men's Dark Shadow Grey Heavy Duty Hoodie
(9, 'https://images.bewakoof.com/t320/men-s-jet-black-icon-typography-oversized-sweater-497714-1738049300-1.jpg', 'Men''s Dark Shadow Grey Hoodie - Front', 1),
(9, 'https://images.bewakoof.com/t320/men-s-grey-cotton-linen-shirt-677609-1753854961-1.jpg', 'Men''s Dark Shadow Grey Hoodie - Detail', 2),

-- 10: Men's Blarney Green Heavy Duty Oversized Sweatshirt
(10, 'https://images.bewakoof.com/t320/men-s-green-oversized-sweater-644648-1757408064-1.jpg', 'Men''s Blarney Green Oversized Sweatshirt - Front', 1),
(10, 'https://images.bewakoof.com/t320/men-s-opal-blue-tie-dye-oversized-sweater-680213-1757083175-1.jpg', 'Men''s Blarney Green Oversized Sweatshirt - Detail', 2),

-- 11: Men's Black Reaching Space Back Printed Hoodie
(11, 'https://images.bewakoof.com/t320/men-s-gardenia-nostalgia-typography-oversized-sweater-497705-1763040709-1.jpg', 'Men''s Space Back Printed Hoodie - Front', 1),
(11, 'https://images.bewakoof.com/t320/men-s-jet-black-icon-typography-oversized-sweater-497714-1738049300-1.jpg', 'Men''s Space Back Printed Hoodie - Detail', 2),

-- 12: Men's Navy & Cream Varsity Colorblock Bomber Jacket
(12, 'https://images.bewakoof.com/t320/men-s-white-blue-color-block-oversized-sweater-644668-1756730862-1.jpg', 'Men''s Varsity Colorblock Jacket - Front', 1),
(12, 'https://images.bewakoof.com/t320/men-s-navy-blue-sweater-680215-1757342083-1.jpg', 'Men''s Varsity Colorblock Jacket - Detail', 2),

-- 13: Men's Mustard Yellow Minimalist Embroidered Sweatshirt
(13, 'https://images.bewakoof.com/t320/men-s-opal-blue-tie-dye-oversized-sweater-680213-1757083175-1.jpg', 'Men''s Minimalist Sweatshirt - Front', 1),

-- 14: Men's Charcoal Grey Cable Knit Winter Sweater
(14, 'https://images.bewakoof.com/t320/men-s-navy-blue-sweater-680215-1757342083-1.jpg', 'Men''s Cable Knit Winter Sweater - Front', 1),

-- 15: Men's Cream Essential Full-Zip Fleece Hoodie
(15, 'https://images.bewakoof.com/t320/men-s-white-better-better-graphic-printed-boxy-fit-vest-684010-1758891610-1.jpg', 'Men''s Cream Fleece Hoodie - Front', 1),

-- 16: Men's Black Solid Oversized Fleece Joggers
(16, 'https://images.bewakoof.com/t320/men-s-black-joggers-580405-1756128443-1.jpg', 'Men''s Black Oversized Joggers - Front', 1),

-- 17: Men's Slate Grey Multi-Pocket Cargo Joggers
(17, 'https://images.bewakoof.com/t320/men-s-grey-oversized-cargo-warm-joggers-604216-1764596628-1.jpg', 'Men''s Slate Grey Cargo Joggers - Front', 1),

-- 18: Men's Indigo Blue Slim Straight Stretchable Jeans
(18, 'https://images.bewakoof.com/t320/men-s-brown-super-loose-fit-joggers-617457-1737454881-1.jpg', 'Men''s Slim Straight Bottoms - Front', 1),

-- 19: Men's Brazilian Sand Straight Fit Track Pants
(19, 'https://images.bewakoof.com/t320/1004040_2026-01-08t11-52-21_1.jpg', 'Men''s Straight Fit Track Pants - Front', 1),

-- 20: Men's Olive Green Baggy Utility Cargo Pants
(20, 'https://images.bewakoof.com/t320/1004364_2026-08-25t12-36-33_1.jpg', 'Men''s Baggy Utility Cargo Pants - Front', 1),

-- 21: Men's Navy Blue Everyday Cotton Chino Shorts
(21, 'https://images.bewakoof.com/t320/men-s-white-oversized-vest-500148-1747207125-1.jpg', 'Men''s Everyday Cotton Bottoms - Front', 1),

-- 22: Women's Beige Sarcasm Typography Boyfriend T-shirt
(22, 'https://images.bewakoof.com/t320/women-s-ginger-root-brown-pocket-shine-graphic-printed-boyfriend-t-shirt-687590-1758516390-1.jpg', 'Women''s Beige Boyfriend T-shirt - Front', 1),

-- 23: Women's Salsa Red Who Cares Graphic Oversized T-shirt
(23, 'https://images.bewakoof.com/t320/women-s-red-selective-participation-graphic-printed-boyfriend-t-shirt-591632-1758546358-1.jpg', 'Women''s Red Oversized T-shirt - Front', 1),

-- 24: Women's Mellow Rose Pink Own It Graphic Boyfriend T-shirt
(24, 'https://images.bewakoof.com/t320/women-s-mellow-rose-pink-awesome-graphic-printed-boyfriend-t-shirt-687587-1758525046-1.jpg', 'Women''s Mellow Rose Pink Boyfriend T-shirt - Front', 1),

-- 25: Women's Navy Explore Diagon Alley Oversized T-shirt
(25, 'https://images.bewakoof.com/t320/women-s-black-lumos-graphic-printed-boyfriend-t-shirt-589157-1764335335-1.jpg', 'Women''s Explore Diagon Alley Oversized T-shirt - Front', 1),

-- 26: Women's White Essential Ribbed Fitted Crop Top
(26, 'https://images.bewakoof.com/t320/women-s-pink-white-camo-printed-oversized-t-shirt-580371-1765193986-1.jpg', 'Women''s Ribbed Fitted Top - Front', 1),

-- 27: Women's Lavender Mist Solid Oversized T-shirt
(27, 'https://images.bewakoof.com/t320/women-s-green-be-stupid-odie-graphic-printed-oversized-t-shirt-591184-1741325948-1.jpg', 'Women''s Oversized T-shirt - Front', 1),

-- 28: Women's Jet Black Rebel Graphic Racerback Tank Top
(28, 'https://images.bewakoof.com/t320/women-s-brick-red-boyfriend-t-shirt-640618-1764309521-1.jpg', 'Women''s Graphic Top - Front', 1),

-- 29: Women's Emerald Green Street Patch Oversized Sweatshirt
(29, 'https://images.bewakoof.com/t320/women-s-green-oversized-joggers-646700-1764659406-1.jpg', 'Women''s Emerald Green Oversized Apparel - Front', 1),

-- 30: Women's Blush Pink Mood Graphic Sweatshirt
(30, 'https://images.bewakoof.com/t320/women-s-orange-secret-weapon-graphic-printed-oversized-t-shirt-633724-1736762553-1.jpg', 'Women''s Blush Pink Graphic Apparel - Front', 1),

-- 31: Women's Sky Blue Striped Knit Winter Sweater
(31, 'https://images.bewakoof.com/t320/women-s-blue-super-loose-fit-joggers-624667-1764334495-1.jpg', 'Women''s Sky Blue Winter Apparel - Front', 1),

-- 32: Women's Black Everyday Pocket T-shirt Midi Dress
(32, 'https://images.bewakoof.com/t320/women-s-black-baggy-straight-fit-jeans-625162-1751441145-1.jpg', 'Women''s Black Everyday Apparel - Front', 1),

-- 33: Women's Mauve Loungewear Hoodie & Jogger Co-ord Set
(33, 'https://images.bewakoof.com/t320/women-s-beige-oversized-cargo-joggers-609813-1751010526-1.jpg', 'Women''s Loungewear Co-ord Set - Front', 1),

-- 34: Women's Red Pocket Jerry Graphic Boyfriend T-shirt / Dress
(34, 'https://images.bewakoof.com/t320/women-s-red-pocket-jerry-graphic-printed-boyfriend-t-shirt-242000-1753167074-1.jpg', 'Women''s Red Graphic Apparel - Front', 1),

-- 35: Women's Brown Cargo Loungewear
(35, 'https://images.bewakoof.com/t320/women-s-brown-super-loose-fit-cargo-joggers-585682-1751010497-1.jpg', 'Women''s Brown Cargo Loungewear - Front', 1),

-- 36-40: Accessories & Footwear (including 1080p multi-angle gallery for #36)
(36, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-19_1.jpg', 'Streetwear Sneakers - Front', 1),
(36, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-20_2.jpg', 'Streetwear Sneakers - Side', 2),
(36, 'https://images.bewakoof.com/t1080/629620_2026-06-02t13-09-20_3.jpg', 'Streetwear Sneakers - Back', 3),
(37, 'https://images.bewakoof.com/t320/1006484_2026-12-03t12-52-21_1.jpg', 'Streetwear Accessory #37 - Front', 1),
(38, 'https://images.bewakoof.com/t320/1006485_2026-09-07t03-32-15_1.jpg', 'Classico Blue Suede Sneakers - Front', 1),
(39, 'https://images.bewakoof.com/t320/1006827_2026-04-07t09-49-42_1.jpg', 'Varsity Color Block Sneakers - Front', 1),
(40, 'https://images.bewakoof.com/t320/1006836_2026-04-07t09-55-31_1.jpg', 'Velcro Sliders - Front', 1);
