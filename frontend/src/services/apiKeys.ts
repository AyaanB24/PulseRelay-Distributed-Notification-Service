/**
 * API Key Management Service
 * Handles generation, rotation, and revocation of API keys
 */

import { httpClient } from './http';
import { apiEndpoints } from '../config/api';

export interface ApiKey {
  id: string;
  name: string;
  keyValue?: string;  // Only shown once at creation
  keyPrefix: string;
  createdAt: string;
  lastUsedAt?: string;
  expiresAt?: string;
}

export const apiKeysService = {
  /**
   * List all API keys for authenticated tenant
   */
  async listApiKeys(): Promise<ApiKey[]> {
    return httpClient.get<ApiKey[]>(apiEndpoints.tenant.apiKeys.list);
  },

  /**
   * Generate new API key
   */
  async generateApiKey(name: string): Promise<ApiKey> {
    return httpClient.post<ApiKey>(apiEndpoints.tenant.apiKeys.create, { name });
  },

  /**
   * Rotate API key (revoke old, get new)
   */
  async rotateApiKey(keyId: string): Promise<ApiKey> {
    return httpClient.put<ApiKey>(
      apiEndpoints.tenant.apiKeys.revoke(keyId),
      {}
    );
  },

  /**
   * Revoke API key
   */
  async revokeApiKey(keyId: string): Promise<void> {
    return httpClient.delete<void>(apiEndpoints.tenant.apiKeys.revoke(keyId));
  }
};
