package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.config.StylingEngineProperties;
import com.bewakoof.rebuilt.dto.CartResponse;
import com.bewakoof.rebuilt.dto.LookDtos.AlternativeItem;
import com.bewakoof.rebuilt.dto.LookDtos.AlternativesResponse;
import com.bewakoof.rebuilt.dto.LookDtos.GeneratedLook;
import com.bewakoof.rebuilt.dto.LookDtos.LookItem;
import com.bewakoof.rebuilt.dto.LookDtos.LookResponse;
import com.bewakoof.rebuilt.dto.LookDtos.RescoreRequest;
import com.bewakoof.rebuilt.dto.LookDtos.RescoreResponse;
import com.bewakoof.rebuilt.dto.LookDtos.ScoreBreakdown;
import com.bewakoof.rebuilt.dto.LookDtos.SizeOption;
import com.bewakoof.rebuilt.entity.ColorInfo;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.entity.ProductVariant;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LookService {

    public enum ColourStrategy {
        COMPLEMENTARY,
        NEUTRAL_ANCHOR,
        MONOCHROME_ACCENT,
        ANALOGOUS
    }

    public record ColorSpec(
            String name,
            String hex,
            int hue,
            int saturation,
            int lightness,
            boolean neutral
    ) {}

    public record LookTemplate(
            String name,
            List<String> requiredSlots,
            List<String> optionalSlots,
            Set<String> preferredTags,
            Set<String> preferredOccasions,
            Set<String> preferredFits,
            ColourStrategy colourStrategy
    ) {}

    private static final List<LookTemplate> TEMPLATES = List.of(
            new LookTemplate(
                    "Streetwear",
                    List.of("TOP", "BOTTOM"),
                    List.of("LAYER", "ACCESSORY"),
                    Set.of("streetwear", "oversized", "graphic", "utility"),
                    Set.of("STREET", "CASUAL"),
                    Set.of("OVERSIZED", "RELAXED"),
                    ColourStrategy.COMPLEMENTARY
            ),
            new LookTemplate(
                    "Casual",
                    List.of("TOP", "BOTTOM"),
                    List.of("LAYER", "ACCESSORY"),
                    Set.of("casual", "plain", "cozy", "denim"),
                    Set.of("CASUAL", "STREET"),
                    Set.of("REGULAR", "RELAXED", "OVERSIZED"),
                    ColourStrategy.NEUTRAL_ANCHOR
            ),
            new LookTemplate(
                    "Minimal",
                    List.of("TOP", "BOTTOM"),
                    List.of("LAYER", "ACCESSORY"),
                    Set.of("minimal", "plain", "smart", "cozy"),
                    Set.of("SMART", "CASUAL"),
                    Set.of("REGULAR", "SLIM", "RELAXED"),
                    ColourStrategy.MONOCHROME_ACCENT
            ),
            new LookTemplate(
                    "Trendy",
                    List.of("TOP", "BOTTOM"),
                    List.of("LAYER", "ACCESSORY"),
                    Set.of("oversized", "vintage", "athleisure", "graphic"),
                    Set.of("STREET", "SPORT", "CASUAL"),
                    Set.of("OVERSIZED", "RELAXED", "SLIM"),
                    ColourStrategy.ANALOGOUS
            )
    );

    private final ProductRepository productRepository;
    private final StylingEngineProperties properties;
    private final CartService cartService;

    @Transactional(readOnly = true)
    public LookResponse generateLooks(Long pinnedProductId) {
        return getLooks(pinnedProductId, null, null);
    }

    @Transactional(readOnly = true)
    public LookResponse getLooks(Long pinnedProductId, String sessionId, Long userId) {
        List<Product> allProducts = productRepository.findAll();
        Product pinned = allProducts.stream()
                .filter(p -> p.getId().equals(pinnedProductId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + pinnedProductId));

        LookResponse response = generateLooksFromCatalog(pinned, allProducts);
        Set<Long> cartProductIds = resolveCartProductIds(sessionId, userId);
        if (!cartProductIds.isEmpty()) {
            for (GeneratedLook look : response.getLooks()) {
                for (LookItem item : look.getItems()) {
                    item.setInCart(cartProductIds.contains(item.getProductId()));
                }
            }
        }
        return response;
    }

    @Transactional(readOnly = true)
    public AlternativesResponse getAlternatives(
            Long pinnedProductId,
            String slotRaw,
            List<Long> currentItemIds,
            String templateName,
            String sessionId,
            Long userId
    ) {
        String slot = normalizeSlot(slotRaw);
        if (!Set.of("TOP", "BOTTOM", "LAYER", "ACCESSORY", "FOOTWEAR").contains(slot)) {
            throw new IllegalArgumentException("Invalid slot: " + slotRaw);
        }

        List<Product> allProducts = productRepository.findAll();
        Map<Long, Product> byId = new HashMap<>();
        for (Product p : allProducts) {
            byId.put(p.getId(), p);
        }

        Product pinned = byId.get(pinnedProductId);
        if (pinned == null) {
            throw new ResourceNotFoundException("Product not found: " + pinnedProductId);
        }

        LookTemplate template = resolveTemplate(templateName);
        List<Product> currentProducts = new ArrayList<>();
        if (currentItemIds != null) {
            for (Long id : currentItemIds) {
                Product p = byId.get(id);
                if (p != null) {
                    currentProducts.add(p);
                }
            }
        }
        if (currentProducts.stream().noneMatch(p -> p.getId().equals(pinned.getId()))) {
            currentProducts.add(pinned);
        }

        GeneratedLook baseline = evaluateLook(template, pinned, currentProducts);
        double baselineScore = baseline.getOverallScore();

        Long currentSlotProductId = currentProducts.stream()
                .filter(p -> slot.equals(normalizeSlot(p.getSlot())))
                .map(Product::getId)
                .findFirst()
                .orElse(null);

        List<Product> baseWithoutSlot = currentProducts.stream()
                .filter(p -> !slot.equals(normalizeSlot(p.getSlot())))
                .toList();

        Set<Long> cartProductIds = resolveCartProductIds(sessionId, userId);

        List<AlternativeItem> alternatives = allProducts.stream()
                .filter(p -> slot.equals(normalizeSlot(p.getSlot())))
                .filter(p -> isGenderCompatible(pinned.getGender(), p.getGender()))
                .filter(p -> !p.getId().equals(pinned.getId()))
                .filter(p -> !p.getId().equals(currentSlotProductId))
                .map(candidate -> {
                    List<Product> swapped = new ArrayList<>(baseWithoutSlot);
                    swapped.add(candidate);
                    GeneratedLook evaluated = evaluateLook(template, pinned, swapped);
                    LookItem itemDto = toLookItem(candidate, false);
                    itemDto.setInCart(cartProductIds.contains(candidate.getId()));
                    double delta = round1(evaluated.getOverallScore() - baselineScore);
                    return AlternativeItem.builder()
                            .item(itemDto)
                            .newOverallScore(evaluated.getOverallScore())
                            .scoreDelta(delta)
                            .scoreBreakdown(evaluated.getScoreBreakdown())
                            .build();
                })
                .sorted(Comparator
                        .comparingDouble(AlternativeItem::getNewOverallScore).reversed()
                        .thenComparing(a -> a.getItem().getProductId()))
                .limit(10)
                .toList();

        return AlternativesResponse.builder()
                .pinnedProductId(pinnedProductId)
                .slot(slot)
                .templateName(template.name())
                .baselineScore(baselineScore)
                .alternatives(alternatives)
                .build();
    }

    @Transactional(readOnly = true)
    public RescoreResponse rescore(RescoreRequest request, String sessionId, Long userId) {
        List<Product> allProducts = productRepository.findAll();
        Map<Long, Product> byId = new HashMap<>();
        for (Product p : allProducts) {
            byId.put(p.getId(), p);
        }

        Product pinned = byId.get(request.getPinnedProductId());
        if (pinned == null) {
            throw new ResourceNotFoundException("Product not found: " + request.getPinnedProductId());
        }

        List<Product> selected = new ArrayList<>();
        Set<Long> seen = new LinkedHashSet<>();
        for (Long id : request.getItems()) {
            if (id == null || !seen.add(id)) continue;
            Product p = byId.get(id);
            if (p == null) {
                throw new ResourceNotFoundException("Product not found: " + id);
            }
            selected.add(p);
        }
        if (seen.add(pinned.getId())) {
            selected.add(pinned);
        }

        LookTemplate template = resolveTemplate(request.getTemplateName());
        GeneratedLook evaluated = evaluateLook(template, pinned, selected);

        Set<Long> cartProductIds = resolveCartProductIds(sessionId, userId);
        for (LookItem item : evaluated.getItems()) {
            item.setInCart(cartProductIds.contains(item.getProductId()));
        }

        return RescoreResponse.builder()
                .pinnedProductId(pinned.getId())
                .templateName(template.name())
                .items(evaluated.getItems())
                .totalPrice(evaluated.getTotalPrice())
                .overallScore(evaluated.getOverallScore())
                .scoreBreakdown(evaluated.getScoreBreakdown())
                .palette(evaluated.getPalette())
                .reasons(evaluated.getReasons())
                .build();
    }

    private Set<Long> resolveCartProductIds(String sessionId, Long userId) {
        if ((sessionId == null || sessionId.isBlank()) && userId == null) {
            return Set.of();
        }
        CartResponse cart = cartService.getCart(
                sessionId != null && !sessionId.isBlank() ? sessionId.trim() : null,
                userId
        );
        if (cart == null || cart.getItems() == null) {
            return Set.of();
        }
        Set<Long> ids = new HashSet<>();
        for (var item : cart.getItems()) {
            if (item.getProductId() != null) {
                ids.add(item.getProductId());
            }
        }
        return ids;
    }

    private LookTemplate resolveTemplate(String templateName) {
        if (templateName == null || templateName.isBlank()) {
            return TEMPLATES.get(0);
        }
        return TEMPLATES.stream()
                .filter(t -> t.name().equalsIgnoreCase(templateName.trim()))
                .findFirst()
                .orElse(TEMPLATES.get(0));
    }

    private GeneratedLook evaluateLook(LookTemplate template, Product pinned, List<Product> products) {
        List<String> slotOrder = List.of("TOP", "BOTTOM", "LAYER", "ACCESSORY", "FOOTWEAR");
        List<Product> sorted = new ArrayList<>(products);
        sorted.sort(Comparator.comparingInt(p -> {
            int idx = slotOrder.indexOf(normalizeSlot(p.getSlot()));
            return idx >= 0 ? idx : 99;
        }));

        List<ScoreBreakdown> breakdowns = new ArrayList<>();
        for (Product p : sorted) {
            if (!p.getId().equals(pinned.getId())) {
                breakdowns.add(scoreCandidate(p, pinned, sorted, template, Map.of()).breakdown());
            }
        }

        List<LookItem> items = sorted.stream()
                .map(p -> toLookItem(p, p.getId().equals(pinned.getId())))
                .toList();

        List<ColorSpec> paletteSpecs = sorted.stream()
                .map(LookService::extractColorSpec)
                .toList();

        List<String> paletteHex = paletteSpecs.stream()
                .map(ColorSpec::hex)
                .distinct()
                .toList();

        BigDecimal totalPrice = sorted.stream()
                .map(p -> p.getSellingPrice() != null ? p.getSellingPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        ScoreBreakdown avgBreakdown = averageBreakdowns(breakdowns, paletteSpecs, template.colourStrategy());
        double overall = round1(computeWeightedScore(avgBreakdown) * 100.0);
        List<String> reasons = buildReasons(template, sorted, paletteSpecs, avgBreakdown);

        return GeneratedLook.builder()
                .templateName(template.name())
                .colourStrategy(template.colourStrategy().name())
                .items(items)
                .totalPrice(totalPrice)
                .overallScore(overall)
                .scoreBreakdown(ScoreBreakdown.builder()
                        .colourHarmony(round1(avgBreakdown.getColourHarmony() * 100.0))
                        .styleTagOverlap(round1(avgBreakdown.getStyleTagOverlap() * 100.0))
                        .occasionAndFit(round1(avgBreakdown.getOccasionAndFit() * 100.0))
                        .priceBandProximity(round1(avgBreakdown.getPriceBandProximity() * 100.0))
                        .tiebreaker(round1(avgBreakdown.getTiebreaker() * 100.0))
                        .build())
                .palette(paletteHex)
                .reasons(reasons)
                .build();
    }

    /**
     * Pure deterministic generation method (callable directly in unit tests without DB).
     */
    public LookResponse generateLooksFromCatalog(Product pinned, List<Product> catalog) {
        Objects.requireNonNull(pinned, "pinned product must not be null");
        String pinnedSlot = normalizeSlot(pinned.getSlot());

        List<Product> compatible = catalog.stream()
                .filter(p -> isGenderCompatible(pinned.getGender(), p.getGender()))
                .filter(p -> p.getSlot() != null)
                .sorted(Comparator.comparing(Product::getId))
                .toList();

        Map<Long, Integer> usedCounts = new HashMap<>();
        List<GeneratedLook> looks = new ArrayList<>();

        for (LookTemplate template : TEMPLATES) {
            GeneratedLook look = buildLookForTemplate(template, pinned, pinnedSlot, compatible, usedCounts);
            looks.add(look);
            for (LookItem item : look.getItems()) {
                if (!item.isPinned()) {
                    usedCounts.merge(item.getProductId(), 1, Integer::sum);
                }
            }
        }

        return LookResponse.builder()
                .pinnedProductId(pinned.getId())
                .looks(looks)
                .build();
    }

    private GeneratedLook buildLookForTemplate(
            LookTemplate template,
            Product pinned,
            String pinnedSlot,
            List<Product> compatibleCatalog,
            Map<Long, Integer> usedCounts
    ) {
        List<String> targetSlots = new ArrayList<>(template.requiredSlots());
        for (String opt : template.optionalSlots()) {
            if (!targetSlots.contains(opt)) {
                targetSlots.add(opt);
            }
        }
        if (!targetSlots.contains(pinnedSlot)) {
            targetSlots.add(pinnedSlot);
        }

        List<Product> chosenProducts = new ArrayList<>();
        chosenProducts.add(pinned);

        List<ScoreBreakdown> candidateBreakdowns = new ArrayList<>();

        for (String slot : targetSlots) {
            if (slot.equals(pinnedSlot)) {
                continue;
            }
            List<Product> slotCandidates = compatibleCatalog.stream()
                    .filter(p -> slot.equals(normalizeSlot(p.getSlot())))
                    .filter(p -> !p.getId().equals(pinned.getId()))
                    .toList();

            if (slotCandidates.isEmpty()) {
                continue;
            }

            ScoredCandidate best = slotCandidates.stream()
                    .map(candidate -> scoreCandidate(candidate, pinned, chosenProducts, template, usedCounts))
                    .max(Comparator
                            .comparingDouble(ScoredCandidate::finalScore)
                            .thenComparing(sc -> -sc.product().getId())) // lower ID wins on exact tie
                    .orElse(null);

            if (best != null) {
                chosenProducts.add(best.product());
                candidateBreakdowns.add(best.breakdown());
            }
        }

        // Order items consistently: TOP, BOTTOM, LAYER, ACCESSORY, FOOTWEAR
        List<String> slotOrder = List.of("TOP", "BOTTOM", "LAYER", "ACCESSORY", "FOOTWEAR");
        chosenProducts.sort(Comparator.comparingInt(p -> {
            int idx = slotOrder.indexOf(normalizeSlot(p.getSlot()));
            return idx >= 0 ? idx : 99;
        }));

        List<LookItem> items = chosenProducts.stream()
                .map(p -> toLookItem(p, p.getId().equals(pinned.getId())))
                .toList();

        List<ColorSpec> paletteSpecs = chosenProducts.stream()
                .map(LookService::extractColorSpec)
                .toList();

        List<String> paletteHex = paletteSpecs.stream()
                .map(ColorSpec::hex)
                .distinct()
                .toList();

        BigDecimal totalPrice = chosenProducts.stream()
                .map(p -> p.getSellingPrice() != null ? p.getSellingPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        ScoreBreakdown avgBreakdown = averageBreakdowns(candidateBreakdowns, paletteSpecs, template.colourStrategy());
        double overall = computeWeightedScore(avgBreakdown) * 100.0;
        double roundedOverall = Math.round(overall * 10.0) / 10.0;

        List<String> reasons = buildReasons(template, chosenProducts, paletteSpecs, avgBreakdown);

        return GeneratedLook.builder()
                .templateName(template.name())
                .colourStrategy(template.colourStrategy().name())
                .items(items)
                .totalPrice(totalPrice)
                .overallScore(roundedOverall)
                .scoreBreakdown(ScoreBreakdown.builder()
                        .colourHarmony(round1(avgBreakdown.getColourHarmony() * 100.0))
                        .styleTagOverlap(round1(avgBreakdown.getStyleTagOverlap() * 100.0))
                        .occasionAndFit(round1(avgBreakdown.getOccasionAndFit() * 100.0))
                        .priceBandProximity(round1(avgBreakdown.getPriceBandProximity() * 100.0))
                        .tiebreaker(round1(avgBreakdown.getTiebreaker() * 100.0))
                        .build())
                .palette(paletteHex)
                .reasons(reasons)
                .build();
    }

    private record ScoredCandidate(Product product, ScoreBreakdown breakdown, double finalScore) {}

    private ScoredCandidate scoreCandidate(
            Product candidate,
            Product pinned,
            List<Product> currentLook,
            LookTemplate template,
            Map<Long, Integer> usedCounts
    ) {
        List<ColorSpec> candidatePalette = new ArrayList<>(currentLook.size() + 1);
        for (Product p : currentLook) {
            candidatePalette.add(extractColorSpec(p));
        }
        candidatePalette.add(extractColorSpec(candidate));

        double colourScore = scoreColourHarmony(candidatePalette, template.colourStrategy());
        double tagScore = scoreStyleTagOverlap(candidate, pinned, template);
        double occasionFitScore = scoreOccasionAndFit(candidate, pinned, template);
        double priceScore = scorePriceBandProximity(candidate, pinned);
        double tieScore = scoreDeterministicTiebreaker(candidate);

        ScoreBreakdown breakdown = ScoreBreakdown.builder()
                .colourHarmony(colourScore)
                .styleTagOverlap(tagScore)
                .occasionAndFit(occasionFitScore)
                .priceBandProximity(priceScore)
                .tiebreaker(tieScore)
                .build();

        double weighted = computeWeightedScore(breakdown);
        int priorUses = usedCounts.getOrDefault(candidate.getId(), 0);
        double penalized = Math.max(0.0, weighted - (priorUses * properties.getDiversityPenalty()));

        return new ScoredCandidate(candidate, breakdown, penalized);
    }

    private double computeWeightedScore(ScoreBreakdown b) {
        StylingEngineProperties.Weights w = properties.getWeights();
        return b.getColourHarmony() * w.getColourHarmony()
                + b.getStyleTagOverlap() * w.getStyleTagOverlap()
                + b.getOccasionAndFit() * w.getOccasionAndFit()
                + b.getPriceBandProximity() * w.getPriceBandProximity()
                + b.getTiebreaker() * w.getTiebreaker();
    }

    /**
     * Pure HSL colour harmony scoring in [0.0, 1.0].
     * Evaluates neutral anchor, monochrome + one accent, analogous, complementary,
     * and applies a clash penalty for discordant saturated hues.
     */
    public static double scoreColourHarmony(List<ColorSpec> palette, ColourStrategy strategy) {
        if (palette == null || palette.isEmpty()) {
            return 0.5;
        }

        List<ColorSpec> nonNeutrals = palette.stream()
                .filter(c -> !c.neutral() && c.saturation() >= 20)
                .toList();

        long neutralCount = palette.size() - nonNeutrals.size();

        // All neutral or neutral base + 1 accent is universally harmonious
        if (nonNeutrals.isEmpty()) {
            return strategy == ColourStrategy.NEUTRAL_ANCHOR ? 0.96 : 0.88;
        }
        if (nonNeutrals.size() == 1) {
            return (strategy == ColourStrategy.NEUTRAL_ANCHOR || strategy == ColourStrategy.MONOCHROME_ACCENT)
                    ? 0.98
                    : 0.90;
        }

        // Compare pairwise hue distances among non-neutral accents
        double maxHueDiff = 0.0;
        double minHueDiff = 180.0;
        boolean hasClash = false;

        for (int i = 0; i < nonNeutrals.size(); i++) {
            for (int j = i + 1; j < nonNeutrals.size(); j++) {
                int diff = circularHueDistance(nonNeutrals.get(i).hue(), nonNeutrals.get(j).hue());
                if (diff > maxHueDiff) maxHueDiff = diff;
                if (diff < minHueDiff) minHueDiff = diff;

                // Discordant mid-range hue gap (55..135 deg) with saturated colours -> clash
                if (diff >= 55 && diff <= 135
                        && nonNeutrals.get(i).saturation() >= 35
                        && nonNeutrals.get(j).saturation() >= 35) {
                    hasClash = true;
                }
            }
        }

        double baseScore;
        if (maxHueDiff <= 22) {
            // Monochrome family
            baseScore = (strategy == ColourStrategy.MONOCHROME_ACCENT) ? 0.96 : 0.86;
        } else if (maxHueDiff <= 48) {
            // Analogous harmony
            baseScore = (strategy == ColourStrategy.ANALOGOUS) ? 0.95 : 0.84;
        } else if (nonNeutrals.size() == 2 && minHueDiff >= 145 && maxHueDiff <= 215) {
            // Complementary pair
            baseScore = (strategy == ColourStrategy.COMPLEMENTARY) ? 0.95 : 0.82;
        } else if (hasClash) {
            // Clash penalty
            baseScore = Math.max(0.20, 0.50 - 0.10 * Math.max(0, nonNeutrals.size() - 2));
        } else {
            baseScore = 0.68;
        }

        // Small neutral anchor bonus when at least one neutral balances multiple accents
        if (neutralCount >= 1 && !hasClash) {
            baseScore = Math.min(1.0, baseScore + 0.04);
        }

        return clamp01(baseScore);
    }

    private static int circularHueDistance(int h1, int h2) {
        int raw = Math.abs((h1 % 360) - (h2 % 360));
        return Math.min(raw, 360 - raw);
    }

    private double scoreStyleTagOverlap(Product candidate, Product pinned, LookTemplate template) {
        Set<String> candTags = toLowerSet(candidate.getStyleTags());
        Set<String> pinnedTags = toLowerSet(pinned.getStyleTags());

        if (candTags.isEmpty()) {
            return 0.35;
        }

        long templateMatches = candTags.stream()
                .filter(template.preferredTags()::contains)
                .count();
        double templateRatio = Math.min(1.0, (double) templateMatches / Math.max(1, Math.min(2, template.preferredTags().size())));

        double pinnedJaccard = 0.0;
        if (!pinnedTags.isEmpty()) {
            Set<String> union = new HashSet<>(candTags);
            union.addAll(pinnedTags);
            long inter = candTags.stream().filter(pinnedTags::contains).count();
            pinnedJaccard = (double) inter / union.size();
        }

        return clamp01(0.65 * templateRatio + 0.35 * pinnedJaccard);
    }

    private double scoreOccasionAndFit(Product candidate, Product pinned, LookTemplate template) {
        double occasionScore = 0.4;
        String candOcc = candidate.getOccasion() != null ? candidate.getOccasion().toUpperCase(Locale.ROOT) : "";
        String pinOcc = pinned.getOccasion() != null ? pinned.getOccasion().toUpperCase(Locale.ROOT) : "";

        if (!candOcc.isEmpty() && candOcc.equals(pinOcc)) {
            occasionScore = 1.0;
        } else if (template.preferredOccasions().contains(candOcc)) {
            occasionScore = 0.85;
        }

        double fitScore = 0.5;
        String candFit = candidate.getFit() != null ? candidate.getFit().toUpperCase(Locale.ROOT) : "";
        if (template.preferredFits().contains(candFit)) {
            fitScore = 1.0;
        } else if (candFit.equals("REGULAR")) {
            fitScore = 0.75;
        }

        return clamp01(0.55 * occasionScore + 0.45 * fitScore);
    }

    private double scorePriceBandProximity(Product candidate, Product pinned) {
        double p1 = pinned.getSellingPrice() != null ? pinned.getSellingPrice().doubleValue() : 999.0;
        double p2 = candidate.getSellingPrice() != null ? candidate.getSellingPrice().doubleValue() : 999.0;
        double ratio = Math.abs(p1 - p2) / Math.max(p1, 500.0);
        return clamp01(1.0 - Math.min(1.0, ratio * 0.6));
    }

    private double scoreDeterministicTiebreaker(Product candidate) {
        int pop = candidate.getPopularityScore() != null ? candidate.getPopularityScore() : 500;
        double normPop = Math.min(1.0, Math.max(0.0, pop / 1000.0));
        double idTie = 1.0 / (1.0 + candidate.getId() * 0.001);
        return clamp01(0.8 * normPop + 0.2 * idTie);
    }

    private ScoreBreakdown averageBreakdowns(
            List<ScoreBreakdown> breakdowns,
            List<ColorSpec> fullPalette,
            ColourStrategy strategy
    ) {
        if (breakdowns.isEmpty()) {
            return ScoreBreakdown.builder()
                    .colourHarmony(scoreColourHarmony(fullPalette, strategy))
                    .styleTagOverlap(1.0)
                    .occasionAndFit(1.0)
                    .priceBandProximity(1.0)
                    .tiebreaker(1.0)
                    .build();
        }
        double n = breakdowns.size();
        return ScoreBreakdown.builder()
                .colourHarmony(scoreColourHarmony(fullPalette, strategy))
                .styleTagOverlap(breakdowns.stream().mapToDouble(ScoreBreakdown::getStyleTagOverlap).sum() / n)
                .occasionAndFit(breakdowns.stream().mapToDouble(ScoreBreakdown::getOccasionAndFit).sum() / n)
                .priceBandProximity(breakdowns.stream().mapToDouble(ScoreBreakdown::getPriceBandProximity).sum() / n)
                .tiebreaker(breakdowns.stream().mapToDouble(ScoreBreakdown::getTiebreaker).sum() / n)
                .build();
    }

    private List<String> buildReasons(
            LookTemplate template,
            List<Product> items,
            List<ColorSpec> palette,
            ScoreBreakdown breakdown
    ) {
        List<String> reasons = new ArrayList<>();

        long neutrals = palette.stream().filter(ColorSpec::neutral).count();
        long accents = palette.size() - neutrals;
        if (neutrals >= 1 && accents == 1) {
            reasons.add("Neutral base with one accent");
        } else if (accents == 0) {
            reasons.add("Clean tonal neutral palette");
        } else if (template.colourStrategy() == ColourStrategy.ANALOGOUS && breakdown.getColourHarmony() >= 0.8) {
            reasons.add("Analogous colour harmony");
        } else if (template.colourStrategy() == ColourStrategy.COMPLEMENTARY && breakdown.getColourHarmony() >= 0.8) {
            reasons.add("Bold complementary colour contrast");
        } else if (breakdown.getColourHarmony() >= 0.8) {
            reasons.add("Balanced HSL colour pairing");
        }

        long oversizedCount = items.stream()
                .filter(p -> "OVERSIZED".equalsIgnoreCase(p.getFit()))
                .count();
        if (oversizedCount >= 2) {
            reasons.add("Cohesive oversized silhouette");
        } else {
            reasons.add(template.name() + " fit & occasion match");
        }

        Set<String> allTags = new LinkedHashSet<>();
        for (Product p : items) {
            allTags.addAll(toLowerSet(p.getStyleTags()));
        }
        List<String> matched = template.preferredTags().stream()
                .filter(allTags::contains)
                .sorted()
                .limit(2)
                .toList();
        if (!matched.isEmpty()) {
            reasons.add("Shared tags: " + String.join(", ", matched));
        }

        return reasons;
    }

    private static ColorSpec extractColorSpec(Product product) {
        if (product.getVariants() != null && !product.getVariants().isEmpty()) {
            ProductVariant v = product.getVariants().stream()
                    .filter(pv -> Boolean.TRUE.equals(pv.getIsDefault()))
                    .findFirst()
                    .orElse(product.getVariants().get(0));
            ColorInfo ci = v.getColor();
            if (ci != null) {
                return new ColorSpec(
                        ci.getName(),
                        ci.getHex(),
                        ci.getHue().intValue(),
                        ci.getSaturation().intValue(),
                        ci.getLightness().intValue(),
                        Boolean.TRUE.equals(ci.getIsNeutral())
                );
            }
            return new ColorSpec(v.getColorName(), v.getColorHex(), 0, 0, 20, true);
        }
        return new ColorSpec("Jet Black", "#111827", 221, 39, 11, true);
    }

    private static LookItem toLookItem(Product product, boolean pinned) {
        ProductVariant defVariant = null;
        if (product.getVariants() != null && !product.getVariants().isEmpty()) {
            defVariant = product.getVariants().stream()
                    .filter(v -> Boolean.TRUE.equals(v.getIsDefault()) && v.getStockQty() > 0)
                    .findFirst()
                    .orElse(product.getVariants().stream()
                            .filter(v -> v.getStockQty() > 0)
                            .findFirst()
                            .orElse(product.getVariants().get(0)));
        }

        String imageUrl = (product.getImages() != null && !product.getImages().isEmpty())
                ? product.getImages().get(0).getUrl()
                : null;

        String targetColor = defVariant != null ? defVariant.getColorName() : null;
        List<SizeOption> sizeOptions = (product.getVariants() != null)
                ? product.getVariants().stream()
                        .filter(v -> targetColor == null || targetColor.equalsIgnoreCase(v.getColorName()))
                        .map(v -> SizeOption.builder()
                                .variantId(v.getId())
                                .sizeLabel(v.getSizeLabel())
                                .stockQty(v.getStockQty())
                                .build())
                        .toList()
                : List.of();

        return LookItem.builder()
                .slot(normalizeSlot(product.getSlot()))
                .pinned(pinned)
                .productId(product.getId())
                .slug(product.getSlug())
                .title(product.getTitle())
                .brand(product.getBrand())
                .sellingPrice(product.getSellingPrice())
                .mrp(product.getMrp())
                .imageUrl(imageUrl)
                .defaultVariantId(defVariant != null ? defVariant.getId() : null)
                .sizeLabel(defVariant != null ? defVariant.getSizeLabel() : null)
                .colorName(defVariant != null ? defVariant.getColorName() : "Jet Black")
                .colorHex(defVariant != null ? defVariant.getColorHex() : "#111827")
                .fit(product.getFit())
                .occasion(product.getOccasion())
                .styleTags(product.getStyleTags() != null ? List.copyOf(product.getStyleTags()) : List.of())
                .availableSizes(sizeOptions)
                .build();
    }

    private static boolean isGenderCompatible(String pinnedGender, String candidateGender) {
        if (pinnedGender == null || candidateGender == null) return true;
        String pg = pinnedGender.toLowerCase(Locale.ROOT);
        String cg = candidateGender.toLowerCase(Locale.ROOT);
        if (pg.equals("unisex") || cg.equals("unisex")) return true;
        return pg.equals(cg);
    }

    private static String normalizeSlot(String slot) {
        return slot == null ? "TOP" : slot.trim().toUpperCase(Locale.ROOT);
    }

    private static Set<String> toLowerSet(List<String> list) {
        if (list == null || list.isEmpty()) return Set.of();
        Set<String> out = new HashSet<>();
        for (String s : list) {
            if (s != null && !s.isBlank()) {
                out.add(s.trim().toLowerCase(Locale.ROOT));
            }
        }
        return out;
    }

    private static double clamp01(double v) {
        return Math.max(0.0, Math.min(1.0, v));
    }

    private static double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
