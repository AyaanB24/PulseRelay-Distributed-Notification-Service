package com.pulserelay.repository;

import com.pulserelay.entity.Notification;
import com.pulserelay.entity.Tenant;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Notification entity.
 * Handles database operations for notifications.
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    /**
     * Find an existing notification by tenant and idempotency key.
     */
    Optional<Notification> findByTenantAndIdempotencyKey(Tenant tenant, String idempotencyKey);

    /**
     * Count notifications by tenant and status for dashboard metrics
     */
    Long countByTenantIdAndStatus(UUID tenantId, Notification.NotificationStatus status);

    /**
     * Count total notifications for a tenant
     */
    Long countByTenantId(UUID tenantId);

    /**
     * Find recent notifications for dashboard (sorted by created date, limited)
     */
    @Query("SELECT n FROM Notification n WHERE n.tenant.id = :tenantId ORDER BY n.createdAt DESC")
    List<Notification> findRecentByTenantId(@Param("tenantId") UUID tenantId, Pageable pageable);

    /**
     * Find notifications by tenant and status with pagination
     */
    @Query("SELECT n FROM Notification n WHERE n.tenant.id = :tenantId AND n.status = :status ORDER BY n.createdAt DESC")
    List<Notification> findByTenantIdAndStatus(@Param("tenantId") UUID tenantId, @Param("status") Notification.NotificationStatus status, Pageable pageable);

    /**
     * Find notifications by tenant and event type with pagination
     */
    @Query("SELECT n FROM Notification n WHERE n.tenant.id = :tenantId AND n.eventType = :eventType ORDER BY n.createdAt DESC")
    List<Notification> findByTenantIdAndEventType(@Param("tenantId") UUID tenantId, @Param("eventType") String eventType, Pageable pageable);

    /**
     * Find notifications by tenant with pagination
     */
    @Query("SELECT n FROM Notification n WHERE n.tenant.id = :tenantId ORDER BY n.createdAt DESC")
    List<Notification> findByTenantId(@Param("tenantId") UUID tenantId, Pageable pageable);

    /**
     * Find notifications by tenant and date range
     */
    @Query("SELECT n FROM Notification n WHERE n.tenant.id = :tenantId AND n.createdAt >= :startDate AND n.createdAt <= :endDate ORDER BY n.createdAt DESC")
    List<Notification> findByTenantIdAndDateRange(@Param("tenantId") UUID tenantId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, Pageable pageable);

    /**
     * Find notification by ID and tenant (security check)
     */
    Optional<Notification> findByIdAndTenantId(UUID id, UUID tenantId);

    /**
     * Count notifications by tenant and status (for filtering options)
     */
    Long countByTenantIdAndStatusIn(UUID tenantId, Iterable<Notification.NotificationStatus> statuses);
}
