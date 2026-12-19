package com.bewakoof.rebuilt.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Arrays;
import java.util.List;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String env = "development";
    private String corsOrigins = "http://localhost:5173,http://127.0.0.1:5173";
    private String jwtSecret = "bewakoof-rebuilt-dev-secret-key-please-override-in-prod-256bits";
    private long jwtExpirationMs = 86400000L;

    public List<String> getCorsOriginList() {
        return Arrays.stream(corsOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
