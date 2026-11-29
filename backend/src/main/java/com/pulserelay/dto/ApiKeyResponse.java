package com.pulserelay.dto;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response DTO for API key operations
 */
public class ApiKeyResponse {

    public UUID id;
    public String keyValue;  // Only shown once at creation time
    public String keyPrefix;  // Shows last 4 characters for identification
    public LocalDateTime createdAt;
    public LocalDateTime lastUsedAt;
    public LocalDateTime expiresAt;
    public String name;

    public ApiKeyResponse(UUID id, String keyValue, String keyPrefix, LocalDateTime createdAt, 
                         LocalDateTime lastUsedAt, LocalDateTime expiresAt, String name) {
        this.id = id;
        this.keyValue = keyValue;
        this.keyPrefix = keyPrefix;
        this.createdAt = createdAt;
        this.lastUsedAt = lastUsedAt;
        this.expiresAt = expiresAt;
        this.name = name;
    }

    public ApiKeyResponse(UUID id, String keyPrefix, LocalDateTime createdAt, 
                         LocalDateTime lastUsedAt, LocalDateTime expiresAt, String name) {
        this.id = id;
        this.keyValue = null;  // Don't expose key value after creation
        this.keyPrefix = keyPrefix;
        this.createdAt = createdAt;
        this.lastUsedAt = lastUsedAt;
        this.expiresAt = expiresAt;
        this.name = name;
    }
}
