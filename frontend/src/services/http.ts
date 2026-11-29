/**
 * HTTP Client Service
 * Centralized Axios instance with interceptors for both API key and JWT authentication
 */

import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { apiConfig } from '../config/api';

class HttpClient {
  private client: AxiosInstance;
  private apiKey: string | null = null;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  constructor() {
    this.apiKey = localStorage.getItem('apiKey');
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');

    this.client = axios.create({
      baseURL: apiConfig.fullUrl,
      timeout: apiConfig.timeout,
      headers: apiConfig.headers
    });

    // Request interceptor - add authentication
    this.client.interceptors.request.use(
      (config) => {
        // Add JWT Bearer token if available
        if (this.accessToken) {
          config.headers[apiConfig.authorizationHeader] = `Bearer ${this.accessToken}`;
        }
        // Otherwise add API key if available
        else if (this.apiKey && !config.headers[apiConfig.adminSecretHeader]) {
          config.headers[apiConfig.apiKeyHeader] = this.apiKey;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle errors and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          // Try to refresh token
          if (this.refreshToken) {
            if (!this.isRefreshing) {
              this.isRefreshing = true;

              return this.client
                .post('/v1/auth/refresh', {}, {
                  headers: {
                    [apiConfig.refreshTokenHeader]: this.refreshToken
                  }
                })
                .then((response) => {
                  const { accessToken, refreshToken } = response.data;
                  this.setTokens(accessToken, refreshToken);
                  this.isRefreshing = false;

                  // Notify all subscribers of the new token
                  this.refreshSubscribers.forEach((cb) => cb(accessToken));
                  this.refreshSubscribers = [];

                  // Retry original request
                  originalRequest._retry = true;
                  if (originalRequest.headers) {
                    originalRequest.headers[apiConfig.authorizationHeader] = `Bearer ${accessToken}`;
                  }
                  return this.client(originalRequest);
                })
                .catch((err) => {
                  this.clearAuth();
                  this.isRefreshing = false;
                  this.redirectToLogin();
                  return Promise.reject(err);
                });
            } else {
              // Wait for refresh to complete
              return new Promise((resolve) => {
                this.refreshSubscribers.push((token: string) => {
                  if (originalRequest.headers) {
                    originalRequest.headers[apiConfig.authorizationHeader] = `Bearer ${token}`;
                  }
                  resolve(this.client(originalRequest));
                });
              });
            }
          } else {
            // No refresh token available, redirect to login
            this.clearAuth();
            this.redirectToLogin();
          }
        } else if (error.response?.status === 401) {
          // Clear auth on 401
          this.clearAuth();
          this.redirectToLogin();
        }

        return Promise.reject(error);
      }
    );
  }

  private redirectToLogin(): void {
    const currentPath = window.location.pathname;
    if (currentPath !== '/login') {
      window.location.href = '/login?reason=expired';
    }
  }

  // ===== API Key Methods (Legacy) =====

  setApiKey(key: string): void {
    this.apiKey = key;
    localStorage.setItem('apiKey', key);
  }

  // ===== JWT Methods =====

  setTokens(accessToken: string, refreshToken: string): void {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    return this.refreshToken;
  }

  // ===== General Auth =====

  clearAuth(): void {
    this.apiKey = null;
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('apiKey');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  hasAuth(): boolean {
    return this.apiKey !== null || this.accessToken !== null;
  }

  /**
   * GET request
   */
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.get<T>(url, config).then(res => res.data);
  }

  /**
   * POST request
   */
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.post<T>(url, data, config).then(res => res.data);
  }

  /**
   * PUT request
   */
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put<T>(url, data, config).then(res => res.data);
  }

  /**
   * PATCH request
   */
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.patch<T>(url, data, config).then(res => res.data);
  }

  /**
   * DELETE request
   */
  ['delete']<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete<T>(url, config).then(res => res.data);
  }

  /**
   * Get raw Axios instance for advanced usage
   */
  getAxiosInstance(): AxiosInstance {
    return this.client;
  }
}

export const httpClient = new HttpClient();
