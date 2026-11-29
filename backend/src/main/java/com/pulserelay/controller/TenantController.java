package com.pulserelay.controller;

import com.pulserelay.config.TenantPrincipal;
import com.pulserelay.dto.TenantInfoResponse;
import com.pulserelay.entity.ApiKey;
import com.pulserelay.service.ApiKeyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Tenant endpoints for authenticated tenant operations.
 * All endpoints require X-API-KEY authentication.
 * Tenant information is extracted from the authenticated security context.
 */
@RestController
@RequestMapping("/v1/tenant")
@RequiredArgsConstructor
@Slf4j
public class TenantController {

    private final ApiKeyService apiKeyService;

    /**
     * Get authenticated tenant information.
     * 
     * Endpoint: GET /api/v1/tenant/me
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Response (200 OK):
     * {
     *   "tenantId": "550e8400-e29b-41d4-a716-446655440000",
     *   "organizationName": "Flipkart",
     *   "contactEmail": "admin@flipkart.com",
     *   "status": "ACTIVE"
     * }
     * 
     * Response (401 Unauthorized):
     * - Missing X-API-KEY header
     * - Invalid or revoked API key
     * - Associated tenant is SUSPENDED
     * 
     * @return TenantInfoResponse with authenticated tenant details
     */
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<TenantInfoResponse> getTenantInfo() {
        try {
            // Extract authentication from SecurityContext
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                log.warn("No authenticated principal found in security context");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            // Get the authenticated tenant principal
            Object principal = authentication.getPrincipal();

            if (!(principal instanceof TenantPrincipal)) {
                log.error("Principal is not a TenantPrincipal: {}", principal.getClass().getName());
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }

            TenantPrincipal tenantPrincipal = (TenantPrincipal) principal;

            // Build response using principal information
            // The principal already contains verified tenant information and status
            // No need to query database again
            TenantInfoResponse response = TenantInfoResponse.from(tenantPrincipal, tenantPrincipal.getStatus());

            log.debug("Tenant information retrieved for tenant: {}", tenantPrincipal.getTenantId());

            return ResponseEntity.ok(response);

        } catch (Exception exception) {
            log.error("Unexpected error while retrieving tenant information", exception);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * List all API keys for the authenticated tenant.
     * 
     * Endpoint: GET /api/v1/tenant/api-keys
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Response (200 OK):
     * [
     *   {
     *     "id": "550e8400-e29b-41d4-a716-446655440000",
     *     "name": "default",
     *     "status": "ACTIVE",
     *     "createdAt": "2026-11-29T12:34:56",
     *     "lastUsedAt": "2026-11-29T13:45:00"
     *   }
     * ]
     * 
     * Response (401 Unauthorized):
     * - Missing or invalid X-API-KEY
     * 
     * @return List of API keys for the tenant (without exposing key hashes)
     */
    @GetMapping("/api-keys")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ApiKeyResponse>> listApiKeys() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            Object principal = authentication.getPrincipal();
            if (!(principal instanceof TenantPrincipal)) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }

            TenantPrincipal tenantPrincipal = (TenantPrincipal) principal;
            List<ApiKey> keys = apiKeyService.listApiKeysByTenant(tenantPrincipal.getTenantId());

            List<ApiKeyResponse> response = keys.stream()
                .map(this::toApiKeyResponse)
                .collect(Collectors.toList());

            log.debug("Listed {} API keys for tenant: {}", response.size(), tenantPrincipal.getTenantId());
            return ResponseEntity.ok(response);

        } catch (Exception exception) {
            log.error("Error listing API keys", exception);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Create a new API key for the authenticated tenant.
     * 
     * Endpoint: POST /api/v1/tenant/api-keys
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Request body:
     * {
     *   "name": "production-key"
     * }
     * 
     * Response (201 Created):
     * {
     *   "id": "550e8400-e29b-41d4-a716-446655440000",
     *   "name": "production-key",
     *   "apiKey": "pr_live_xxxxxxxxxxxxxxxxxxxx",
     *   "createdAt": "2026-11-29T12:34:56",
     *   "warning": "⚠️ Save your API key securely. It will not be shown again."
     * }
     * 
     * @param request API key creation request with name
     * @return Newly created API key (shown only once)
     */
    @PostMapping("/api-keys")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CreateApiKeyResponse> createApiKey(@RequestBody CreateApiKeyRequest request) {
        try {
            if (request.name() == null || request.name().isBlank()) {
                return ResponseEntity.badRequest().build();
            }

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            Object principal = authentication.getPrincipal();
            if (!(principal instanceof TenantPrincipal)) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }

            TenantPrincipal tenantPrincipal = (TenantPrincipal) principal;
            String rawApiKey = apiKeyService.createApiKeyForTenant(
                tenantPrincipal.getTenantId(),
                request.name()
            );

            // Note: We generate a temporary ID for response - in production, should fetch the actual key entity
            CreateApiKeyResponse response = new CreateApiKeyResponse(
                UUID.randomUUID(),
                request.name(),
                rawApiKey,
                LocalDateTime.now(),
                "⚠️ Save your API key securely. It will not be shown again."
            );

            log.info("Created new API key '{}' for tenant: {}", request.name(), tenantPrincipal.getTenantId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (Exception exception) {
            log.error("Error creating API key", exception);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Revoke an API key.
     * 
     * Endpoint: DELETE /api/v1/tenant/api-keys/{keyId}
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Response (204 No Content):
     * - API key successfully revoked
     * 
     * Response (401 Unauthorized):
     * - Missing or invalid X-API-KEY
     * 
     * Response (404 Not Found):
     * - API key not found or belongs to different tenant
     * 
     * @param keyId The ID of the API key to revoke
     */
    @DeleteMapping("/api-keys/{keyId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> revokeApiKey(@PathVariable String keyId) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            Object principal = authentication.getPrincipal();
            if (!(principal instanceof TenantPrincipal)) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }

            TenantPrincipal tenantPrincipal = (TenantPrincipal) principal;
            apiKeyService.revokeApiKeyForTenant(UUID.fromString(keyId), tenantPrincipal.getTenantId());

            log.info("Revoked API key: {}", keyId);
            return ResponseEntity.noContent().build();

        } catch (IllegalArgumentException e) {
            log.warn("Invalid keyId format: {}", keyId);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } catch (Exception exception) {
            log.error("Error revoking API key", exception);
            if (exception.getMessage() != null && exception.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Convert ApiKey entity to response DTO (without exposing key hash).
     */
    private ApiKeyResponse toApiKeyResponse(ApiKey apiKey) {
        return new ApiKeyResponse(
            apiKey.getId(),
            apiKey.getName(),
            apiKey.getStatus().toString(),
            apiKey.getCreatedAt(),
            apiKey.getLastUsedAt()
        );
    }

    /**
     * Response DTO for API key listing.
     */
    public record ApiKeyResponse(
        UUID id,
        String name,
        String status,
        LocalDateTime createdAt,
        LocalDateTime lastUsedAt
    ) {}

    /**
     * Request DTO for creating API keys.
     */
    public record CreateApiKeyRequest(
        String name
    ) {}

    /**
     * Response DTO for newly created API keys (key shown only once).
     */
    public record CreateApiKeyResponse(
        UUID id,
        String name,
        String apiKey,
        LocalDateTime createdAt,
        String warning
    ) {}
}
