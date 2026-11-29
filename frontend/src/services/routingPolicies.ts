/**
 * Routing Policies Service
 * Manages routing policy CRUD operations and state changes
 */

import { httpClient } from './http';
import { apiEndpoints } from '../config/api';

export type RoutingPolicyPriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';
export type ChannelType = 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';

export interface RoutingPolicy {
  id: string;
  eventType: string;
  primaryChannels: string;
  fallbackChannels?: string;
  priority: RoutingPolicyPriority;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoutingPolicyRequest {
  eventType: string;
  primaryChannels: string;
  fallbackChannels?: string;
  priority: RoutingPolicyPriority;
  enabled?: boolean;
}

export interface UpdateRoutingPolicyRequest extends CreateRoutingPolicyRequest {}

export const AVAILABLE_CHANNELS: ChannelType[] = ['EMAIL', 'SMS', 'PUSH', 'IN_APP'];

export const routingPoliciesService = {
  /**
   * List all routing policies for the tenant
   */
  async listPolicies(): Promise<RoutingPolicy[]> {
    return httpClient.get<RoutingPolicy[]>(apiEndpoints.routingPolicies.list);
  },

  /**
   * Get a specific routing policy
   */
  async getPolicy(policyId: string): Promise<RoutingPolicy> {
    return httpClient.get<RoutingPolicy>(apiEndpoints.routingPolicies.get(policyId));
  },

  /**
   * Create a new routing policy
   */
  async createPolicy(request: CreateRoutingPolicyRequest): Promise<RoutingPolicy> {
    return httpClient.post<RoutingPolicy>(
      apiEndpoints.routingPolicies.create,
      request
    );
  },

  /**
   * Update an existing routing policy
   */
  async updatePolicy(
    policyId: string,
    request: UpdateRoutingPolicyRequest
  ): Promise<RoutingPolicy> {
    return httpClient.put<RoutingPolicy>(
      apiEndpoints.routingPolicies.update(policyId),
      request
    );
  },

  /**
   * Enable a routing policy
   */
  async enablePolicy(policyId: string): Promise<RoutingPolicy> {
    return httpClient.patch<RoutingPolicy>(
      apiEndpoints.routingPolicies.enable(policyId),
      {}
    );
  },

  /**
   * Disable a routing policy
   */
  async disablePolicy(policyId: string): Promise<RoutingPolicy> {
    return httpClient.patch<RoutingPolicy>(
      apiEndpoints.routingPolicies.disable(policyId),
      {}
    );
  },

  /**
   * Delete a routing policy
   */
  async deletePolicy(policyId: string): Promise<void> {
    return httpClient.delete<void>(apiEndpoints.routingPolicies.delete(policyId));
  }
};
