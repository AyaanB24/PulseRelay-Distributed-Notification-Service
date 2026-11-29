package com.pulserelay.controller;

import com.pulserelay.config.TenantPrincipal;
import com.pulserelay.dto.NotificationDashboardResponse;
import com.pulserelay.entity.Notification;
import com.pulserelay.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Dashboard endpoints for retrieving notification metrics and analytics
 */
@RestController
@RequestMapping("/v1/dashboard")
@RequiredArgsConstructor
@Slf4j
public class DashboardController {

    private final NotificationRepository notificationRepository;

    /**
     * Get dashboard metrics: total, successful, failed, pending notifications
     * 
     * Endpoint: GET /api/v1/dashboard/metrics
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Response (200 OK):
     * {
     *   "totalNotifications": 150,
     *   "successfulNotifications": 120,
     *   "failedNotifications": 20,
     *   "pendingNotifications": 10
     * }
     */
    @GetMapping("/metrics")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<NotificationDashboardResponse> getMetrics() {
        try {
            UUID tenantId = getTenantId();

            Long total = notificationRepository.countByTenantId(tenantId);
            Long sent = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.SENT);
            Long failed = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.FAILED);
            Long pending = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.PENDING);

            NotificationDashboardResponse response = NotificationDashboardResponse.builder()
                    .totalNotifications(total != null ? total : 0L)
                    .successfulNotifications(sent != null ? sent : 0L)
                    .failedNotifications(failed != null ? failed : 0L)
                    .pendingNotifications(pending != null ? pending : 0L)
                    .build();

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching dashboard metrics", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Get recent notifications for dashboard activity feed
     * 
     * Endpoint: GET /api/v1/dashboard/recent?limit=10
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Query Parameters:
     *   limit: Number of recent notifications to return (default: 10, max: 100)
     * 
     * Response (200 OK):
     * {
     *   "notifications": [
     *     {
     *       "id": "550e8400-e29b-41d4-a716-446655440000",
     *       "eventType": "order_confirmation",
     *       "status": "SENT",
     *       "requestedChannels": "EMAIL,SMS",
     *       "createdAt": "2026-11-15T12:34:56"
     *     }
     *   ]
     * }
     */
    @GetMapping("/recent")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getRecentNotifications(
            @RequestParam(defaultValue = "10") int limit) {
        try {
            UUID tenantId = getTenantId();

            // Cap limit to prevent unbounded queries
            int safeLimitLimit = Math.min(limit, 100);
            Pageable pageable = PageRequest.of(0, safeLimitLimit);

            List<Notification> notifications = notificationRepository.findRecentByTenantId(tenantId, pageable);

            Map<String, Object> response = new HashMap<>();
            response.put("notifications", notifications.stream().map(n -> Map.of(
                    "id", n.getId(),
                    "eventType", n.getEventType(),
                    "status", n.getStatus().toString(),
                    "requestedChannels", n.getRequestedChannels(),
                    "createdAt", n.getCreatedAt()
            )).toList());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching recent notifications", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Get status distribution for pie/bar chart
     * 
     * Endpoint: GET /api/v1/dashboard/status-distribution
     * 
     * Headers:
     *   X-API-KEY: The tenant's API key (required)
     * 
     * Response (200 OK):
     * {
     *   "distribution": [
     *     {"status": "SENT", "count": 120},
     *     {"status": "FAILED", "count": 20},
     *     {"status": "PENDING", "count": 10}
     *   ]
     * }
     */
    @GetMapping("/status-distribution")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getStatusDistribution() {
        try {
            UUID tenantId = getTenantId();

            Long sentCount = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.SENT);
            Long failedCount = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.FAILED);
            Long pendingCount = notificationRepository.countByTenantIdAndStatus(tenantId, Notification.NotificationStatus.PENDING);

            List<Map<String, Object>> distribution = List.of(
                    Map.of("status", "SENT", "count", sentCount != null ? sentCount : 0L),
                    Map.of("status", "FAILED", "count", failedCount != null ? failedCount : 0L),
                    Map.of("status", "PENDING", "count", pendingCount != null ? pendingCount : 0L)
            );

            Map<String, Object> response = new HashMap<>();
            response.put("distribution", distribution);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error fetching status distribution", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Extract tenant ID from security context
     */
    private UUID getTenantId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("No authenticated principal found");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof TenantPrincipal)) {
            throw new IllegalStateException("Principal is not a TenantPrincipal");
        }

        return ((TenantPrincipal) principal).getTenantId();
    }

    /**
     * List all notifications with pagination
     * 
     * Endpoint: GET /api/v1/dashboard/notifications?page=0&size=20
     */
    @GetMapping("/notifications")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> listNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String eventType) {
        try {
            UUID tenantId = getTenantId();
            Pageable pageable = PageRequest.of(page, Math.min(size, 100));

            List<Notification> notifications;
            Long total;

            if (status != null && !status.isEmpty()) {
                try {
                    Notification.NotificationStatus statusEnum = Notification.NotificationStatus.valueOf(status.toUpperCase());
                    notifications = notificationRepository.findByTenantIdAndStatus(tenantId, statusEnum, pageable);
                    total = notificationRepository.countByTenantIdAndStatus(tenantId, statusEnum);
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().build();
                }
            } else if (eventType != null && !eventType.isEmpty()) {
                notifications = notificationRepository.findByTenantIdAndEventType(tenantId, eventType, pageable);
                total = (long) notifications.size();
            } else {
                notifications = notificationRepository.findByTenantId(tenantId, pageable);
                total = notificationRepository.countByTenantId(tenantId);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("notifications", notifications.stream().map(n -> Map.of(
                    "id", n.getId(),
                    "eventType", n.getEventType(),
                    "status", n.getStatus().toString(),
                    "requestedChannels", n.getRequestedChannels(),
                    "priority", n.getPriority().toString(),
                    "createdAt", n.getCreatedAt()
            )).toList());
            response.put("total", total);
            response.put("page", page);
            response.put("size", size);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error listing notifications", e);
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Get notification details
     * 
     * Endpoint: GET /api/v1/dashboard/notifications/{notificationId}
     */
    @GetMapping("/notifications/{notificationId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getNotificationDetails(
            @PathVariable String notificationId) {
        try {
            UUID tenantId = getTenantId();
            UUID notifId = UUID.fromString(notificationId);

            Optional<Notification> notification = notificationRepository.findByIdAndTenantId(notifId, tenantId);
            if (notification.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Notification n = notification.get();
            Map<String, Object> response = new HashMap<>();
            response.put("id", n.getId());
            response.put("eventType", n.getEventType());
            response.put("status", n.getStatus().toString());
            response.put("priority", n.getPriority().toString());
            response.put("requestedChannels", n.getRequestedChannels());
            response.put("recipientEmail", n.getRecipientEmail());
            response.put("recipientPhone", n.getRecipientPhone());
            response.put("recipientUserId", n.getRecipientUserId());
            response.put("payload", n.getPayload());
            response.put("createdAt", n.getCreatedAt());
            response.put("updatedAt", n.getUpdatedAt());

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            log.error("Error fetching notification details", e);
            return ResponseEntity.status(500).build();
        }
    }
}
