/**
 * Dashboard Service
 * Fetches dashboard metrics and analytics
 */

import { httpClient } from './http';
import { apiEndpoints } from '../config/api';

export interface DashboardMetrics {
  totalNotifications: number;
  successfulNotifications: number;
  failedNotifications: number;
  pendingNotifications: number;
}

export interface RecentNotification {
  id: string;
  eventType: string;
  status: string;
  requestedChannels: string;
  createdAt: string;
}

export interface StatusDistributionItem {
  status: string;
  count: number;
}

export const dashboardService = {
  /**
   * Get dashboard metrics
   */
  async getMetrics(): Promise<DashboardMetrics> {
    return httpClient.get<DashboardMetrics>(apiEndpoints.dashboard.metrics);
  },

  /**
   * Get recent notifications
   */
  async getRecentNotifications(limit: number = 10): Promise<{ notifications: RecentNotification[] }> {
    return httpClient.get<{ notifications: RecentNotification[] }>(
      `${apiEndpoints.dashboard.recent}?limit=${limit}`
    );
  },

  /**
   * Get status distribution for charts
   */
  async getStatusDistribution(): Promise<{ distribution: StatusDistributionItem[] }> {
    return httpClient.get<{ distribution: StatusDistributionItem[] }>(
      apiEndpoints.dashboard.statusDistribution
    );
  }
};
