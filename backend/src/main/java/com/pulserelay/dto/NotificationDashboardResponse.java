package com.pulserelay.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Dashboard metrics for notifications
 */
@Data
@Builder
public class NotificationDashboardResponse {
    private Long totalNotifications;
    private Long successfulNotifications;
    private Long failedNotifications;
    private Long pendingNotifications;
}

/**
 * Recent notification summary for dashboard
 */
@Data
@Builder
class RecentNotificationResponse {
    private UUID id;
    private String eventType;
    private String status;
    private String requestedChannels;
    private LocalDateTime createdAt;
}
