package com.synapse.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

/**
 * Validates the Supabase (PostgreSQL) connection on startup.
 * All credentials come from environment variables — never hardcoded.
 */
@Slf4j
@Component
public class SupabaseConfig {

    private final DataSource dataSource;

    @Value("${spring.datasource.url}")
    private String dbUrl;

    public SupabaseConfig(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void validateConnection() {
        try (Connection conn = dataSource.getConnection()) {
            log.info("Supabase PostgreSQL connection established. Catalog: {}", conn.getCatalog());
        } catch (SQLException e) {
            log.error("Failed to connect to Supabase PostgreSQL: {}", e.getMessage());
            throw new RuntimeException("Database connection validation failed on startup", e);
        }
    }
}
