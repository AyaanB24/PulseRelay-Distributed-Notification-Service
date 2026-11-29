/**
 * Notifications Service
 * Fetches and manages notifications with filtering, pagination, and search
 */

import { httpClient } from './http';
import { apiEndpoints } from '../config/api';

export type NotificationStatus = 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'EXPIRED';
export type NotificationPriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';

export interface Notification {
  id: string;
  eventType: string;
  status: NotificationStatus;
  priority: NotificationPriority;
  requestedChannels: string;
  createdAt: string;
}

export interface NotificationDetails extends Notification {
  recipientEmail?: string;
  recipientPhone?: string;
  recipientUserId?: string;
  payload?: Record<string, unknown>;
  updatedAt: string;
}

export interface ListNotificationsResponse {
  notifications: Notification[];
  total: number;
  page: number;
  size: number;
}

export interface ListNotificationsParams {
  page?: number;
  size?: number;
  status?: NotificationStatus;
  eventType?: string;
}

export const notificationsService = {
  /**
   * List notifications with pagination and filters
   */
  async listNotifications(params: ListNotificationsParams = {}): Promise<ListNotificationsResponse> {
    const page = params.page ?? 0;
    const size = params.size ?? 20;
    
    let url = `${apiEndpoints.dashboard.listNotifications}?page=${page}&size=${size}`;
    
    if (params.status) {
      url += `&status=${params.status}`;
    }
    
    if (params.eventType) {
      url += `&eventType=${params.eventType}`;
    }
    
    return httpClient.get<ListNotificationsResponse>(url);
  },

  /**
   * Get notification details
   */
  async getNotificationDetails(notificationId: string): Promise<NotificationDetails> {
    return httpClient.get<NotificationDetails>(
      apiEndpoints.dashboard.getNotification(notificationId)
    );
  }
};
