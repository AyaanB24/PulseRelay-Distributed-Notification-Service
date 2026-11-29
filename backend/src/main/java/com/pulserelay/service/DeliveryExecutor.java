package com.pulserelay.service;

import com.pulserelay.entity.Notification;
import com.pulserelay.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Delivery Executor - Phase 09/10
 * Schedules and executes delivery for PROCESSING notifications
 * 
 * Flow:
 * 1. Find all notifications in PROCESSING status
 * 2. For each notification, execute delivery through the appropriate provider
 * 3. Update notification status based on delivery result
 * 4. If delivery fails and is retryable, schedule for retry
 * 
 * This scheduler runs every 5 seconds to quickly execute deliveries
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class DeliveryExecutor {

    private final NotificationRepository notificationRepository;
    private final DeliveryService deliveryService;

    /**
     * Execute delivery for all PROCESSING notifications
     * Runs every 5 seconds to ensure quick delivery
     */
    @Scheduled(fixedDelayString = "${pulserelay.delivery.poll-interval:5000}")
    @Transactional
    public void executeProcessingDeliveries() {
        try {
            // Find all notifications in PROCESSING status
            List<Notification> processingNotifications = notificationRepository
                .findByStatus(Notification.NotificationStatus.PROCESSING);

            if (processingNotifications.isEmpty()) {
                log.debug("No notifications in PROCESSING status");
                return;
            }

            log.info("Found {} notifications in PROCESSING status", processingNotifications.size());

            // Execute delivery for each notification
            for (Notification notification : processingNotifications) {
                try {
                    executeDeliveryForNotification(notification);
                } catch (Exception e) {
                    log.error("Error executing delivery for notification {}: {}",
                            notification.getId(), e.getMessage(), e);
                    // Continue with next notification even if this one fails
                }
            }

        } catch (Exception e) {
            log.error("Error in delivery executor: {}", e.getMessage(), e);
        }
    }

    /**
     * Execute delivery for a single notification
     */
    private void executeDeliveryForNotification(Notification notification) {
        log.info("Executing delivery for notification: id={}, eventType={}, recipient={}",
                notification.getId(), notification.getEventType(), notification.getRecipientEmail());

        try {
            // Determine channel (from requested channels or default to EMAIL)
            String channel = notification.getRequestedChannels();
            if (channel == null || channel.isBlank()) {
                channel = "EMAIL";
            }
            
            // For now, we only support EMAIL, so extract first channel
            if (channel.contains(",")) {
                channel = channel.split(",")[0].trim();
            }

            // Get recipient based on channel
            String recipient = getRecipientForChannel(notification, channel);
            if (recipient == null) {
                log.warn("No recipient found for notification {} on channel {}", notification.getId(), channel);
                notification.setStatus(Notification.NotificationStatus.FAILED);
                notificationRepository.save(notification);
                return;
            }

            // Build email subject and body from payload
            String subject = buildEmailSubject(notification);
            String body = buildEmailBody(notification);

            // Execute delivery through the provider
            com.pulserelay.entity.DeliveryAttempt attempt = deliveryService.executeDelivery(
                    notification.getTenant().getId(),
                    notification.getId(),
                    channel,
                    recipient,
                    subject,
                    body
            );

            log.info("Delivery attempt recorded for notification {}: status={}, provider={}",
                    notification.getId(), attempt.getStatus(), attempt.getProvider());

            // Update notification status based on delivery result
            updateNotificationStatus(notification, attempt);

        } catch (Exception e) {
            log.error("Failed to execute delivery for notification {}: {}",
                    notification.getId(), e.getMessage(), e);
            
            // Mark notification as FAILED if delivery execution itself fails
            notification.setStatus(Notification.NotificationStatus.FAILED);
            notificationRepository.save(notification);
        }
    }

    /**
     * Get recipient address based on channel
     */
    private String getRecipientForChannel(Notification notification, String channel) {
        return switch (channel.toUpperCase()) {
            case "EMAIL" -> notification.getRecipientEmail();
            case "SMS" -> notification.getRecipientPhone();
            case "PUSH", "IN_APP" -> notification.getRecipientUserId() != null ? notification.getRecipientUserId().toString() : null;
            default -> null;
        };
    }

    /**
     * Build email subject from notification
     */
    private String buildEmailSubject(Notification notification) {
        // Try to get subject from payload, otherwise use event type
        if (notification.getPayload() != null) {
            Object subject = notification.getPayload().get("subject");
            if (subject != null) {
                return subject.toString();
            }
        }
        return "Notification: " + notification.getEventType();
    }

    /**
     * Build email body from notification payload
     */
    private String buildEmailBody(Notification notification) {
        // For now, just convert payload to formatted JSON
        if (notification.getPayload() != null) {
            Object message = notification.getPayload().get("message");
            if (message != null) {
                return message.toString();
            }
            
            // If no message, format the entire payload
            StringBuilder body = new StringBuilder();
            body.append("Event Type: ").append(notification.getEventType()).append("\n");
            body.append("Priority: ").append(notification.getPriority()).append("\n\n");
            body.append("Details:\n");
            notification.getPayload().forEach((key, value) -> 
                body.append("  ").append(key).append(": ").append(value).append("\n")
            );
            return body.toString();
        }
        return "Notification for event: " + notification.getEventType();
    }

    /**
     * Update notification status based on delivery attempt result
     */
    private void updateNotificationStatus(Notification notification,
            com.pulserelay.entity.DeliveryAttempt attempt) {
        
        switch (attempt.getStatus()) {
            case DELIVERED:
                notification.setStatus(Notification.NotificationStatus.SENT);
                log.info("Notification {} delivered successfully", notification.getId());
                break;
                
            case ACCEPTED:
                notification.setStatus(Notification.NotificationStatus.SENT);
                log.info("Notification {} accepted by provider", notification.getId());
                break;
                
            case FAILED:
                if (attempt.getIsRetryable()) {
                    notification.setStatus(Notification.NotificationStatus.PENDING);
                    log.info("Notification {} failed but retryable, will retry", notification.getId());
                } else {
                    notification.setStatus(Notification.NotificationStatus.FAILED);
                    log.error("Notification {} failed permanently", notification.getId());
                }
                break;
                
            case PERMANENT_FAILURE:
                notification.setStatus(Notification.NotificationStatus.FAILED);
                log.error("Notification {} permanent failure: {}", notification.getId(), attempt.getErrorMessage());
                break;
                
            case RETRY_SCHEDULED:
                notification.setStatus(Notification.NotificationStatus.PENDING);
                log.info("Notification {} retry scheduled", notification.getId());
                break;
                
            default:
                log.warn("Unknown delivery status for notification {}: {}", notification.getId(), attempt.getStatus());
        }

        notificationRepository.save(notification);
    }
}
