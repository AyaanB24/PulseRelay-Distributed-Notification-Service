package com.pulserelay.repository;

import com.pulserelay.entity.ApiKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApiKeyRepository extends JpaRepository<ApiKey, UUID> {

    /**
     * Find API key by key hash with eager fetch of tenant
     * Uses JOIN FETCH to load tenant immediately (avoids lazy initialization exception in filter)
     */
    @Query("SELECT ak FROM ApiKey ak JOIN FETCH ak.tenant WHERE ak.keyHash = :keyHash AND ak.status = :status")
    Optional<ApiKey> findByKeyHashAndStatus(String keyHash, ApiKey.ApiKeyStatus status);

    /**
     * Find all active API keys for a tenant with eager fetch
     * Uses ak.tenant.id because tenant is the relationship, not tenantId
     */
    @Query("SELECT ak FROM ApiKey ak JOIN FETCH ak.tenant WHERE ak.tenant.id = :tenantId AND ak.status = :status")
    List<ApiKey> findByTenantIdAndStatus(UUID tenantId, ApiKey.ApiKeyStatus status);

    /**
     * Find all API keys for a tenant (including inactive) with eager fetch
     * Uses ak.tenant.id because tenant is the relationship, not tenantId
     */
    @Query("SELECT ak FROM ApiKey ak JOIN FETCH ak.tenant WHERE ak.tenant.id = :tenantId")
    List<ApiKey> findByTenantId(UUID tenantId);

    /**
     * Find all API keys by status with eager fetch of tenant
     * Used during authentication to check all active keys
     */
    @Query("SELECT ak FROM ApiKey ak JOIN FETCH ak.tenant WHERE ak.status = :status")
    List<ApiKey> findByStatus(ApiKey.ApiKeyStatus status);
}
