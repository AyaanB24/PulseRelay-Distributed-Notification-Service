package com.pulserelay.service;

import com.pulserelay.dto.ApiKeyResponse;
import com.pulserelay.entity.ApiKey;
import com.pulserelay.entity.Tenant;
import com.pulserelay.exception.ApiKeyException;
import com.pulserelay.repository.ApiKeyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class ApiKeyService {

    private final ApiKeyRepository apiKeyRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String API_KEY_PREFIX = "pr_";
    private static final int API_KEY_LENGTH = 32;  // 32 bytes = 256 bits

    /**
     * Authenticate API key (used by ApiKeyAuthenticationFilter)
     * Returns the ApiKey entity if valid
     * 
     * Flow:
     * 1. Extract prefix and check if key looks valid
     * 2. Get all ACTIVE keys
     * 3. Try to find by hashing the raw key (brute force resistant)
     * 4. Verify status is ACTIVE
     * 5. Check expiry
     * 6. Update last_used_at timestamp
     * 7. Return ApiKey entity for context
     */
    @Transactional
    public ApiKey authenticateApiKey(String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            log.error("API key is null or blank");
            throw new ApiKeyException("API key is required");
        }

        // Remove prefix if present
        String rawKey = apiKey.startsWith(API_KEY_PREFIX) 
                ? apiKey.substring(API_KEY_PREFIX.length()) 
                : apiKey;

        log.debug("Authenticating API key with length: {}", rawKey.length());

        // Get all ACTIVE keys (we'll verify hash on each one)
        // This is necessary because we can't directly query by hash without trying all keys
        // In production, consider using a faster hash lookup strategy
        List<ApiKey> allActiveKeys = apiKeyRepository.findByStatus(ApiKey.ApiKeyStatus.ACTIVE);
        log.debug("Found {} active API keys in database", allActiveKeys.size());
        
        if (allActiveKeys.isEmpty()) {
            log.error("No active API keys found in database");
            throw new ApiKeyException("No valid API keys configured");
        }
        
        for (ApiKey candidate : allActiveKeys) {
            try {
                // Verify the raw key matches the stored hash using BCrypt
                if (passwordEncoder.matches(rawKey, candidate.getKeyHash())) {
                    log.debug("API key hash matched for tenant: {}", candidate.getTenant().getId());
                    
                    // Check if key has expired
                    if (candidate.getExpiresAt() != null && candidate.getExpiresAt().isBefore(LocalDateTime.now())) {
                        log.error("API key has expired: {}", candidate.getId());
                        throw new ApiKeyException("API key has expired");
                    }

                    // Update last used timestamp
                    candidate.setLastUsedAt(LocalDateTime.now());
                    apiKeyRepository.save(candidate);

                    log.debug("API key authenticated successfully for tenant: {}", candidate.getTenant().getId());
                    return candidate;
                }
            } catch (IllegalArgumentException e) {
                log.debug("Invalid hash format in database for key: {}", candidate.getId(), e);
                // Continue to next key
            }
        }

        // No matching key found
        log.error("No matching API key found in database");
        throw new ApiKeyException("Invalid API key");
    }

    /**
     * Find API key by status (for internal use)
     */
    @Transactional(readOnly = true)
    public List<ApiKey> findByStatus(ApiKey.ApiKeyStatus status) {
        return apiKeyRepository.findByStatus(status);
    }

    /**
     * Create API key for tenant (used by TenantController)
     * Returns the raw API key (shown only once)
     */
    @Transactional
    public String createApiKeyForTenant(UUID tenantId, String name) {
        // Generate secure random key
        String rawKey = generateSecureKey();
        String keyHash = passwordEncoder.encode(rawKey);
        String keyPrefix = getKeyPrefix(rawKey);

        // Create API key record
        Tenant tenant = new Tenant();
        tenant.setId(tenantId);

        ApiKey apiKey = ApiKey.builder()
                .tenant(tenant)
                .name(name)
                .keyHash(keyHash)
                .keyPrefix(keyPrefix)
                .status(ApiKey.ApiKeyStatus.ACTIVE)
                .expiresAt(LocalDateTime.now().plusYears(1))  // 1 year expiry
                .build();

        apiKeyRepository.save(apiKey);
        log.info("API key created for tenant {}", tenantId);

        // Return with full key (only shown once)
        return API_KEY_PREFIX + rawKey;
    }

    /**
     * List all API keys for a tenant (used by TenantController)
     */
    @Transactional(readOnly = true)
    public List<ApiKey> listApiKeysByTenant(UUID tenantId) {
        return apiKeyRepository.findByTenantId(tenantId);
    }

    /**
     * Revoke API key for tenant (used by TenantController)
     */
    @Transactional
    public void revokeApiKeyForTenant(UUID keyId, UUID tenantId) {
        ApiKey apiKey = apiKeyRepository.findById(keyId)
                .orElseThrow(() -> new ApiKeyException("API key not found"));

        // Verify ownership
        if (!apiKey.getTenant().getId().equals(tenantId)) {
            throw new ApiKeyException("API key does not belong to this tenant");
        }

        apiKey.setStatus(ApiKey.ApiKeyStatus.REVOKED);
        apiKeyRepository.save(apiKey);
        log.info("API key revoked for tenant {}", tenantId);
    }

    /**
     * Generate secure random API key
     */
    private String generateSecureKey() {
        SecureRandom random = new SecureRandom();
        byte[] keyBytes = new byte[API_KEY_LENGTH];
        random.nextBytes(keyBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(keyBytes);
    }

    /**
     * Get key prefix (first 4 chars of the raw key)
     * Limited to 10 chars for database storage
     */
    private String getKeyPrefix(String key) {
        if (key == null || key.length() < 4) {
            return "pr_";
        }
        // Just take first 4 characters of the base64 encoded key
        return key.substring(0, Math.min(4, key.length()));
    }
}
