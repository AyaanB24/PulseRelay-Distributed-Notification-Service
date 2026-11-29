/**
 * Delivery Attempts Service
 * Monitors and retrieves delivery attempt history with retry information
 */

export type DeliveryStatus = 'ACCEPTED' | 'DELIVERED' | 'FAILED' | 'PERMANENT_FAILURE' | 'RETRY_SCHEDULED';

export interface DeliveryAttempt {
  id: string;
  notificationId?: string;
  tenantId: string;
  channel: string;
  provider: string;
  recipient?: string;
  status: DeliveryStatus;
  errorCode?: string;
  errorMessage?: string;
  providerMessageId?: string;
  isRetryable: boolean;
  attemptedAt: string;
  nextAttemptAt?: string;
}

export interface DeliveryAttemptFilters {
  provider?: string;
  channel?: string;
  status?: DeliveryStatus;
  startDate?: string;
  endDate?: string;
}

export interface DeliveryAttemptResponse {
  id: string;
  notificationId?: string;
  channel: string;
  provider: string;
  recipient?: string;
  status: DeliveryStatus;
  errorCode?: string;
  errorMessage?: string;
  providerMessageId?: string;
  isRetryable: boolean;
  attemptedAt: string;
  nextAttemptAt?: string;
}

// Status color and label mapping
export const STATUS_INFO: Record<DeliveryStatus, { color: string; label: string; icon: string; description: string }> = {
  ACCEPTED: {
    color: 'bg-blue-100 text-blue-800',
    label: 'Accepted',
    icon: '📨',
    description: 'Provider accepted the delivery request'
  },
  DELIVERED: {
    color: 'bg-green-100 text-green-800',
    label: 'Delivered',
    icon: '✅',
    description: 'Message confirmed delivered by provider'
  },
  FAILED: {
    color: 'bg-orange-100 text-orange-800',
    label: 'Failed',
    icon: '⚠️',
    description: 'Delivery failed - may be retried'
  },
  PERMANENT_FAILURE: {
    color: 'bg-red-100 text-red-800',
    label: 'Permanent Failure',
    icon: '❌',
    description: 'Non-retryable failure - will not be retried'
  },
  RETRY_SCHEDULED: {
    color: 'bg-purple-100 text-purple-800',
    label: 'Retry Scheduled',
    icon: '🔄',
    description: 'Scheduled for retry at specified time'
  }
};

// Channel info for display
export const CHANNEL_INFO: Record<string, { label: string; icon: string }> = {
  EMAIL: { label: 'Email', icon: '📧' },
  SMS: { label: 'SMS', icon: '💬' },
  PUSH: { label: 'Push Notification', icon: '🔔' },
  IN_APP: { label: 'In-App', icon: '📱' }
};

export const deliveryAttemptsService = {
  /**
   * Get delivery attempts for a specific notification
   * Phase 09/10: This will use GET /api/v1/delivery-attempts?notificationId={id}
   * Currently returns placeholder data for UI development
   */
  async getNotificationAttempts(): Promise<DeliveryAttempt[]> {
    try {
      // TODO: Implement when Phase 09/10 endpoints are available
      // const response = await httpClient.get(`/delivery-attempts?notificationId=${notificationId}`);
      // return response.data;
      return Promise.resolve([]);
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch delivery attempts');
    }
  },

  /**
   * Get all delivery attempts for tenant with filtering
   * Phase 09/10: This will use GET /api/v1/delivery-attempts with query params
   * Currently returns placeholder data for UI development
   */
  async listDeliveryAttempts(): Promise<DeliveryAttempt[]> {
    try {
      // TODO: Implement when Phase 09/10 endpoints are available
      // const params = new URLSearchParams();
      // if (filters?.provider) params.append('provider', filters.provider);
      // if (filters?.channel) params.append('channel', filters.channel);
      // if (filters?.status) params.append('status', filters.status);
      // if (filters?.startDate) params.append('startDate', filters.startDate);
      // if (filters?.endDate) params.append('endDate', filters.endDate);
      // const response = await httpClient.get(`/delivery-attempts?${params.toString()}`);
      // return response.data;
      return Promise.resolve([]);
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch delivery attempts');
    }
  },

  /**
   * Get a specific delivery attempt details
   * Phase 09/10: This will use GET /api/v1/delivery-attempts/{id}
   */
  async getDeliveryAttempt(): Promise<DeliveryAttempt> {
    try {
      // TODO: Implement when Phase 09/10 endpoints are available
      // const response = await httpClient.get(`/delivery-attempts/${attemptId}`);
      // return response.data;
      return Promise.reject(new Error('Delivery attempt endpoint not yet implemented'));
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch delivery attempt');
    }
  },

  /**
   * Get retry history for a notification
   * Shows all attempts including scheduled retries
   * Phase 09/10: This will use GET /api/v1/delivery-attempts?notificationId={id}&includeHistory=true
   */
  async getRetryHistory(): Promise<DeliveryAttempt[]> {
    try {
      // TODO: Implement when Phase 09/10 endpoints are available
      return Promise.resolve([]);
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch retry history');
    }
  },

  /**
   * Get retry statistics for a notification
   * Phase 09/10: This will use GET /api/v1/delivery-attempts/stats/{notificationId}
   */
  async getRetryStats(): Promise<{
    totalAttempts: number;
    successfulAttempts: number;
    failedAttempts: number;
    isRetryable: boolean;
    nextRetryAt?: string;
    retryCount: number;
  }> {
    try {
      // TODO: Implement when Phase 09/10 endpoints are available
      return Promise.reject(new Error('Retry stats endpoint not yet implemented'));
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch retry statistics');
    }
  }
};
