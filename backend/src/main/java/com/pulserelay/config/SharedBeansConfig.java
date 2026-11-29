package com.pulserelay.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Shared beans configuration
 * Extracted to avoid circular dependency between SecurityConfig, ApiKeyAuthenticationFilter, and ApiKeyService
 * 
 * This configuration is loaded first and provides beans used by both security and service components
 */
@Configuration
public class SharedBeansConfig {

    /**
     * Password encoder bean - used by SecurityConfig, ApiKeyService, and other security components
     * Extracted to independent config to prevent circular dependency
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
