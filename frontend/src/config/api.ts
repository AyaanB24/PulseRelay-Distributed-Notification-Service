/**
 * API Configuration
 * Uses environment variables for flexible deployment
 */

declare global {
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }

  interface ImportMetaEnv {
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_API_CONTEXT_PATH?: string;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:8084';
const API_CONTEXT_PATH = (import.meta.env.VITE_API_CONTEXT_PATH as string) || '/api';

export const apiConfig = {
  baseURL: API_BASE_URL,
  contextPath: API_CONTEXT_PATH,
  fullUrl: `${API_BASE_URL}${API_CONTEXT_PATH}`,

  // Headers
  headers: {
    'Content-Type': 'application/json'
  },

  // Timeout in milliseconds
  timeout: 30000,

  // API key header name
  apiKeyHeader: 'X-API-KEY',
  adminSecretHeader: 'X-ADMIN-SECRET',
  idempotencyKeyHeader: 'Idempotency-Key',
  
  // JWT headers
  authorizationHeader: 'Authorization',
  refreshTokenHeader: 'X-Refresh-Token'
};

export const apiEndpoints = {
  // Auth endpoints
  auth: {
    register: '/v1/auth/register',
    login: '/v1/auth/login',
    refresh: '/v1/auth/refresh',
    logout: '/v1/auth/logout',
    googleCallback: '/v1/auth/google/callback'
  },

  // User endpoints (deprecated - use tenant.apiKeys instead)
  user: {
    apiKeys: {
      list: '/v1/tenant/api-keys',
      create: '/v1/tenant/api-keys',
      rotate: (id: string) => `/v1/tenant/api-keys/${id}`,
      revoke: (id: string) => `/v1/tenant/api-keys/${id}`
    }
  },

  // Tenant endpoints
  tenant: {
    me: '/v1/tenant/me',
    registerAdmin: '/v1/admin/tenants',
    apiKeys: {
      list: '/v1/tenant/api-keys',
      create: '/v1/tenant/api-keys',
      revoke: (id: string) => `/v1/tenant/api-keys/${id}`
    }
  },

  // Notification endpoints
  notifications: {
    submit: '/v1/notifications',
    testDelivery: '/v1/notifications/test-delivery'
  },

  // Template endpoints
  templates: {
    list: '/v1/notification-templates',
    get: (id: string) => `/v1/notification-templates/${id}`,
    create: '/v1/notification-templates',
    update: (id: string) => `/v1/notification-templates/${id}`,
    delete: (id: string) => `/v1/notification-templates/${id}`,
    enable: (id: string) => `/v1/notification-templates/${id}/enable`,
    disable: (id: string) => `/v1/notification-templates/${id}/disable`,
    render: '/v1/notification-templates/render'
  },

  // Routing policy endpoints
  routingPolicies: {
    list: '/v1/routing-policies',
    get: (id: string) => `/v1/routing-policies/${id}`,
    create: '/v1/routing-policies',
    update: (id: string) => `/v1/routing-policies/${id}`,
    delete: (id: string) => `/v1/routing-policies/${id}`,
    enable: (id: string) => `/v1/routing-policies/${id}/enable`,
    disable: (id: string) => `/v1/routing-policies/${id}/disable`
  },

  // Dashboard endpoints
  dashboard: {
    metrics: '/v1/dashboard/metrics',
    recent: '/v1/dashboard/recent',
    statusDistribution: '/v1/dashboard/status-distribution',
    listNotifications: '/v1/dashboard/notifications',
    getNotification: (id: string) => `/v1/dashboard/notifications/${id}`
  }
};
