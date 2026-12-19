package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.config.StylingEngineProperties;
import com.bewakoof.rebuilt.dto.LookDtos.GeneratedLook;
import com.bewakoof.rebuilt.dto.LookDtos.LookItem;
import com.bewakoof.rebuilt.dto.LookDtos.LookResponse;
import com.bewakoof.rebuilt.entity.ColorInfo;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.entity.ProductImage;
import com.bewakoof.rebuilt.entity.ProductVariant;
import com.bewakoof.rebuilt.repository.ProductRepository;
import com.bewakoof.rebuilt.service.LookService.ColorSpec;
import com.bewakoof.rebuilt.service.LookService.ColourStrategy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class LookServiceTest {

    private LookService lookService;

    @BeforeEach
    void setUp() {
        ProductRepository repo = Mockito.mock(ProductRepository.class);
        StylingEngineProperties props = new StylingEngineProperties();
        CartService cartService = Mockito.mock(CartService.class);
        lookService = new LookService(repo, props, cartService);
    }

    @Test
    void colourHarmony_scoresNeutralAnchorHigh() {
        List<ColorSpec> palette = List.of(
                new ColorSpec("Jet Black", "#111827", 221, 39, 11, true),
                new ColorSpec("White", "#F8FAFC", 210, 40, 98, true),
                new ColorSpec("Olive", "#3F6212", 86, 69, 23, false)
        );
        double score = LookService.scoreColourHarmony(palette, ColourStrategy.NEUTRAL_ANCHOR);
        assertThat(score).isGreaterThanOrEqualTo(0.90);
    }

    @Test
    void colourHarmony_scoresMonochromeAndAnalogousHigh() {
        List<ColorSpec> monochrome = List.of(
                new ColorSpec("Navy", "#1E3A8A", 224, 64, 33, false),
                new ColorSpec("Sky", "#38BDF8", 210, 80, 60, false),
                new ColorSpec("White", "#F8FAFC", 210, 40, 98, true)
        );
        assertThat(LookService.scoreColourHarmony(monochrome, ColourStrategy.MONOCHROME_ACCENT))
                .isGreaterThanOrEqualTo(0.90);

        List<ColorSpec> analogous = List.of(
                new ColorSpec("Mustard", "#EAB308", 45, 93, 47, false),
                new ColorSpec("Olive", "#3F6212", 82, 69, 23, false)
        );
        assertThat(LookService.scoreColourHarmony(analogous, ColourStrategy.ANALOGOUS))
                .isGreaterThanOrEqualTo(0.90);
    }

    @Test
    void colourHarmony_scoresComplementaryHighAndPenalisesClash() {
        List<ColorSpec> complementary = List.of(
                new ColorSpec("Crimson", "#B91C1C", 0, 74, 42, false),
                new ColorSpec("Teal", "#0D9488", 175, 84, 32, false)
        );
        double compScore = LookService.scoreColourHarmony(complementary, ColourStrategy.COMPLEMENTARY);
        assertThat(compScore).isGreaterThanOrEqualTo(0.90);

        List<ColorSpec> clash = List.of(
                new ColorSpec("Crimson", "#B91C1C", 0, 74, 42, false),
                new ColorSpec("Lime", "#65A30D", 95, 85, 45, false)
        );
        double clashScore = LookService.scoreColourHarmony(clash, ColourStrategy.COMPLEMENTARY);
        assertThat(clashScore).isLessThan(0.60);
        assertThat(compScore).isGreaterThan(clashScore + 0.30);
    }

    @Test
    void generateLooks_isDeterministicAndPreservesPinnedSlotAndDiversity() {
        List<Product> catalog = buildSampleCatalog();
        Product pinned = catalog.get(0); // TOP #1

        LookResponse first = lookService.generateLooksFromCatalog(pinned, catalog);

        List<Product> shuffled = new ArrayList<>(catalog);
        Collections.reverse(shuffled);
        LookResponse second = lookService.generateLooksFromCatalog(pinned, shuffled);

        assertThat(first.getLooks()).hasSize(4);
        assertThat(first).isEqualTo(second);

        List<String> templateNames = first.getLooks().stream()
                .map(GeneratedLook::getTemplateName)
                .toList();
        assertThat(templateNames).containsExactly("Streetwear", "Casual", "Minimal", "Trendy");

        for (GeneratedLook look : first.getLooks()) {
            assertThat(look.getItems())
                    .anyMatch(item -> item.isPinned() && item.getProductId().equals(pinned.getId()) && "TOP".equals(item.getSlot()));
            assertThat(look.getItems().stream().map(LookItem::getSlot).toList())
                    .contains("TOP", "BOTTOM");
            assertThat(look.getPalette()).isNotEmpty();
            assertThat(look.getReasons()).isNotEmpty();
            assertThat(look.getOverallScore()).isBetween(0.0, 100.0);

            BigDecimal expectedSum = look.getItems().stream()
                    .map(LookItem::getSellingPrice)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            assertThat(look.getTotalPrice()).isEqualByComparingTo(expectedSum);
        }

        // Diversity: non-pinned bottoms across the 4 looks should not all be identical
        Set<Long> distinctBottoms = first.getLooks().stream()
                .flatMap(l -> l.getItems().stream())
                .filter(i -> "BOTTOM".equals(i.getSlot()))
                .map(LookItem::getProductId)
                .collect(Collectors.toSet());
        assertThat(distinctBottoms.size()).isGreaterThanOrEqualTo(3);
    }

    private static List<Product> buildSampleCatalog() {
        ColorInfo black = ColorInfo.builder().id(1L).name("Jet Black").hex("#111827").hue((short) 221).saturation((byte) 39).lightness((byte) 11).isNeutral(true).build();
        ColorInfo white = ColorInfo.builder().id(2L).name("White").hex("#F8FAFC").hue((short) 210).saturation((byte) 40).lightness((byte) 98).isNeutral(true).build();
        ColorInfo olive = ColorInfo.builder().id(3L).name("Olive").hex("#3F6212").hue((short) 86).saturation((byte) 69).lightness((byte) 23).isNeutral(false).build();
        ColorInfo navy = ColorInfo.builder().id(4L).name("Navy Blue").hex("#1E3A8A").hue((short) 224).saturation((byte) 64).lightness((byte) 33).isNeutral(false).build();
        ColorInfo beige = ColorInfo.builder().id(5L).name("Beige").hex("#E7D8C9").hue((short) 30).saturation((byte) 38).lightness((byte) 85).isNeutral(true).build();

        return List.of(
                makeProduct(1L, "TOP", "OVERSIZED", "STREET", 699, 980, white, List.of("oversized", "graphic", "streetwear")),
                makeProduct(16L, "BOTTOM", "OVERSIZED", "CASUAL", 899, 915, black, List.of("oversized", "plain", "athleisure")),
                makeProduct(17L, "BOTTOM", "RELAXED", "STREET", 1099, 945, olive, List.of("utility", "streetwear")),
                makeProduct(18L, "BOTTOM", "SLIM", "SMART", 999, 905, navy, List.of("denim", "minimal", "smart")),
                makeProduct(19L, "BOTTOM", "RELAXED", "SPORT", 849, 795, beige, List.of("plain", "athleisure", "vintage")),
                makeProduct(9L, "LAYER", "OVERSIZED", "STREET", 1199, 975, black, List.of("oversized", "plain", "cozy")),
                makeProduct(12L, "LAYER", "RELAXED", "STREET", 1699, 890, navy, List.of("vintage", "streetwear", "cozy")),
                makeProduct(14L, "LAYER", "RELAXED", "SMART", 1299, 835, beige, List.of("minimal", "cozy", "smart")),
                makeProduct(35L, "ACCESSORY", "REGULAR", "STREET", 499, 875, black, List.of("minimal", "streetwear")),
                makeProduct(45L, "ACCESSORY", "REGULAR", "CASUAL", 499, 875, olive, List.of("plain", "minimal", "utility")),
                makeProduct(46L, "ACCESSORY", "REGULAR", "STREET", 449, 830, beige, List.of("plain", "minimal", "streetwear"))
        );
    }

    private static Product makeProduct(
            Long id,
            String slot,
            String fit,
            String occasion,
            int price,
            int popularity,
            ColorInfo color,
            List<String> tags
    ) {
        Product p = Product.builder()
                .id(id)
                .slug("prod-" + id)
                .title("Product " + id)
                .brand("Bewakoof®")
                .gender("men")
                .slot(slot)
                .fit(fit)
                .occasion(occasion)
                .sellingPrice(BigDecimal.valueOf(price))
                .mrp(BigDecimal.valueOf(price * 2L))
                .discountPercent(50)
                .ratingAvg(BigDecimal.valueOf(4.6))
                .ratingCount(100)
                .isBestseller(true)
                .isNewArrival(false)
                .popularityScore(popularity)
                .shipsInLabel("Ships in 1-2 days")
                .styleTags(tags)
                .build();

        p.setImages(List.of(ProductImage.builder()
                .id(id * 10)
                .product(p)
                .url("https://images.bewakoof.com/t320/test-" + id + ".jpg")
                .alt("Product " + id)
                .sortOrder(1)
                .build()));

        p.setVariants(List.of(ProductVariant.builder()
                .id(id * 100)
                .product(p)
                .sku("SKU-" + id)
                .colorName(color.getName())
                .color(color)
                .colorHex(color.getHex())
                .sizeLabel("M")
                .stockQty(20)
                .isDefault(true)
                .build()));

        return p;
    }
}
