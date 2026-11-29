/**
 * Authentication Service
 * Handles login, logout, registration, and tenant info fetching with JWT and API key support
 */

import { httpClient } from './http';
import { TenantInfo, AuthResponse, LoginRequest, RegisterRequest } from '../types/api';
import { apiEndpoints } from '../config/api';

export const authService = {
  /**
   * Register new user with email/password and create tenant
   */
  async register(request: RegisterRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>(
      apiEndpoints.auth.register,
      request
    );
    // Store JWT tokens
    httpClient.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  /**
   * Login with email and password
   */
  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>(
      apiEndpoints.auth.login,
      request
    );
    // Store JWT tokens
    httpClient.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  /**
   * Login with API key (legacy)
   */
  async loginWithApiKey(apiKey: string): Promise<TenantInfo> {
    httpClient.setApiKey(apiKey);
    try {
      const tenantInfo = await httpClient.get<TenantInfo>(apiEndpoints.tenant.me);
      return tenantInfo;
    } catch (error) {
      httpClient.clearAuth();
      throw error;
    }
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = httpClient.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    // Create new request without Bearer token authorization (use custom refresh header)
    const response = await httpClient.post<AuthResponse>(
      apiEndpoints.auth.refresh,
      {},
      {
        headers: {
          'X-Refresh-Token': refreshToken
        }
      }
    );
    // Update tokens
    httpClient.setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  /**
   * Logout - invalidate session on server and clear local auth
   */
  async logout(): Promise<void> {
    try {
      await httpClient.post(apiEndpoints.auth.logout, {});
    } catch (error) {
      // Log error but clear auth anyway
      console.error('Logout error:', error);
    } finally {
      httpClient.clearAuth();
    }
  },

  /**
   * Get tenant information
   * Fetches current tenant info if authenticated
   */
  async getTenantInfo(): Promise<TenantInfo | null> {
    if (!httpClient.hasAuth()) {
      return null;
    }
    try {
      return await httpClient.get<TenantInfo>(apiEndpoints.tenant.me);
    } catch (error) {
      return null;
    }
  },

  /**
   * Check if authentication is valid
   */
  hasValidAuth(): boolean {
    return httpClient.hasAuth();
  },

  /**
   * Check if using JWT authentication
   */
  isJwtAuth(): boolean {
    return httpClient.getAccessToken() !== null;
  },

  /**
   * Check if using API key authentication
   */
  isApiKeyAuth(): boolean {
    return !this.isJwtAuth() && this.hasValidAuth();
  }
};
