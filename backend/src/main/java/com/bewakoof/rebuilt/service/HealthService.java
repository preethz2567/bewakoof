package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.config.AppProperties;
import com.bewakoof.rebuilt.dto.HealthResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class HealthService {

    private final JdbcTemplate jdbcTemplate;
    private final AppProperties appProperties;

    public HealthResponse checkHealth() {
        try {
            Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            boolean dbOk = Integer.valueOf(1).equals(result);
            return HealthResponse.builder()
                    .status(dbOk ? "ok" : "unhealthy")
                    .api("ok")
                    .database(dbOk ? "connected" : "unreachable")
                    .env(appProperties.getEnv())
                    .build();
        } catch (Exception ex) {
            log.warn("Database health check failed: {}", ex.getMessage());
            return HealthResponse.builder()
                    .status("unhealthy")
                    .api("ok")
                    .database("unreachable")
                    .env(appProperties.getEnv())
                    .build();
        }
    }
}
