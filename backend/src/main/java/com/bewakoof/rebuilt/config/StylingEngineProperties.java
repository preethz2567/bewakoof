package com.bewakoof.rebuilt.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "app.styling")
public class StylingEngineProperties {

    private Weights weights = new Weights();
    private double diversityPenalty = 0.22;

    @Data
    public static class Weights {
        private double colourHarmony = 0.35;
        private double styleTagOverlap = 0.30;
        private double occasionAndFit = 0.15;
        private double priceBandProximity = 0.10;
        private double tiebreaker = 0.10;
    }
}
