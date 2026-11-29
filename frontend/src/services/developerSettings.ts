/**
 * Developer Settings Service
 * Provides access to API documentation, tenant settings, and secure API key management
 */

import { httpClient } from './http';
import { apiConfig, apiEndpoints } from '../config/api';

export interface TenantInfo {
  tenantId: string;
  organizationName: string;
  contactEmail: string;
  status: string;
}

export interface ApiKeyInfo {
  id: string;
  name: string;
  status: 'ACTIVE' | 'REVOKED';
  createdAt: string;
  lastUsedAt?: string;
}

export interface CreateApiKeyRequest {
  name: string;
}

export interface CreateApiKeyResponse {
  id: string;
  name: string;
  apiKey: string;
  createdAt: string;
  warning: string;
}

export const developerSettingsService = {
  /**
   * Get authenticated tenant information
   * GET /api/v1/tenant/me
   */
  async getTenantInfo(): Promise<TenantInfo> {
    try {
      const response = await httpClient.get<TenantInfo>(apiEndpoints.tenant.me);
      return response;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch tenant information');
    }
  },

  /**
   * Get list of API keys for the tenant
   * GET /api/v1/tenant/api-keys
   */
  async listApiKeys(): Promise<ApiKeyInfo[]> {
    try {
      const response = await httpClient.get(apiEndpoints.tenant.apiKeys.list) as unknown as ApiKeyInfo[];
      return Array.isArray(response) ? response : [];
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to fetch API keys');
    }
  },

  /**
   * Create a new API key
   * POST /api/v1/tenant/api-keys
   */
  async createApiKey(name: string): Promise<CreateApiKeyResponse> {
    try {
      const response = await httpClient.post(apiEndpoints.tenant.apiKeys.create, { name }) as unknown as CreateApiKeyResponse;
      return response;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create API key');
    }
  },

  /**
   * Revoke an API key
   * DELETE /api/v1/tenant/api-keys/{keyId}
   */
  async revokeApiKey(keyId: string): Promise<void> {
    try {
      await httpClient.delete(apiEndpoints.tenant.apiKeys.revoke(keyId));
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to revoke API key');
    }
  }
};

/**
 * API Integration Examples and Documentation
 * Real endpoint and request/response structures for developers
 */
export const API_INTEGRATION = {
  baseUrl: apiConfig.fullUrl,

  endpoints: {
    submitNotification: {
      method: 'POST',
      path: '/v1/notifications',
      fullPath: `${apiConfig.fullUrl}/v1/notifications`,
      description: 'Submit a new notification for delivery',
      headers: {
        'X-API-KEY': '(your API key)',
        'Idempotency-Key': '(unique UUID for this request)',
        'Content-Type': 'application/json'
      },
      requestBody: {
        example: {
          eventType: 'order_confirmation',
          recipientEmail: 'user@example.com',
          recipientPhone: '+1234567890',
          recipientUserId: 'user_123',
          requestedChannels: 'EMAIL',
          priority: 'HIGH',
          payload: {
            orderId: 'ORD-456',
            amount: 99.99,
            currency: 'USD',
            customerName: 'Jane Doe'
          }
        },
        schema: {
          eventType: 'string (required, max 100 chars) - e.g., order_confirmation, payment_failed',
          recipientEmail: 'string (optional) - email address',
          recipientPhone: 'string (optional) - phone number with country code',
          recipientUserId: 'string (optional) - your internal user ID',
          requestedChannels: 'string (required) - currently supported: EMAIL. SMS, PUSH, IN_APP planned for future',
          priority: 'string (required) - CRITICAL, HIGH, NORMAL, or LOW',
          payload: 'object (optional) - template variables and data as key-value pairs'
        },
        notes: [
          'At least one recipient field must be provided (email, phone, or userId)',
          'Channels will be routed according to your routing policies',
          'Idempotency-Key prevents duplicate processing for retried requests',
          'Payload supports template variables that will be substituted in notification templates'
        ]
      },
      response: {
        status: 202,
        statusDescription: 'Accepted',
        body: {
          example: {
            notificationId: '550e8400-e29b-41d4-a716-446655440000',
            status: 'PENDING',
            message: 'Notification accepted for processing',
            createdAt: '2026-11-29T12:34:56.123456'
          }
        },
        notes: [
          'Status 202 Accepted means the notification was queued for processing',
          'Actual delivery may take several seconds depending on routing policies',
          'Use the notificationId to track delivery status later',
          'Duplicate requests (same Idempotency-Key) return the existing notificationId'
        ]
      },
      errorResponses: {
        '400': {
          description: 'Bad Request',
          examples: [
            'Missing required fields (eventType, requestedChannels, priority)',
            'No recipient specified (must have email, phone, or userId)',
            'Invalid channel in requestedChannels',
            'Invalid priority value',
            'Missing Idempotency-Key header'
          ]
        },
        '401': {
          description: 'Unauthorized',
          examples: [
            'Missing X-API-KEY header',
            'Invalid API key',
            'Revoked API key',
            'Tenant account is SUSPENDED'
          ]
        }
      }
    },

    getTenantInfo: {
      method: 'GET',
      path: '/v1/tenant/me',
      fullPath: `${apiConfig.fullUrl}/v1/tenant/me`,
      description: 'Get authenticated tenant information',
      headers: {
        'X-API-KEY': '(your API key)',
        'Content-Type': 'application/json'
      },
      response: {
        status: 200,
        statusDescription: 'OK',
        body: {
          example: {
            tenantId: '550e8400-e29b-41d4-a716-446655440000',
            organizationName: 'Flipkart',
            contactEmail: 'admin@flipkart.com',
            status: 'ACTIVE'
          }
        }
      },
      errorResponses: {
        '401': {
          description: 'Unauthorized',
          examples: [
            'Missing X-API-KEY header',
            'Invalid API key',
            'Tenant account is SUSPENDED'
          ]
        }
      }
    },

    listApiKeys: {
      method: 'GET',
      path: '/v1/tenant/api-keys',
      fullPath: `${apiConfig.fullUrl}/v1/tenant/api-keys`,
      description: 'List all API keys for the authenticated tenant',
      headers: {
        'X-API-KEY': '(your API key)',
        'Content-Type': 'application/json'
      },
      response: {
        status: 200,
        statusDescription: 'OK',
        body: {
          example: [
            {
              id: '550e8400-e29b-41d4-a716-446655440000',
              name: 'default',
              status: 'ACTIVE',
              createdAt: '2026-11-29T12:34:56',
              lastUsedAt: '2026-11-29T13:45:00'
            }
          ]
        }
      }
    },

    createApiKey: {
      method: 'POST',
      path: '/v1/tenant/api-keys',
      fullPath: `${apiConfig.fullUrl}/v1/tenant/api-keys`,
      description: 'Create a new API key for the tenant',
      headers: {
        'X-API-KEY': '(your API key)',
        'Content-Type': 'application/json'
      },
      requestBody: {
        example: {
          name: 'production-key'
        }
      },
      response: {
        status: 201,
        statusDescription: 'Created',
        body: {
          example: {
            id: '550e8400-e29b-41d4-a716-446655440001',
            name: 'production-key',
            apiKey: 'pr_live_[your_actual_key_shown_here_at_creation]',
            createdAt: '2026-11-29T12:34:56',
            warning: '⚠️ Save your API key securely. It will not be shown again.'
          }
        },
        notes: [
          'The API key is shown only once at creation time',
          'Store it securely in environment variables',
          'Never commit API keys to version control'
        ]
      }
    },

    revokeApiKey: {
      method: 'DELETE',
      path: '/v1/tenant/api-keys/{keyId}',
      fullPath: `${apiConfig.fullUrl}/v1/tenant/api-keys/{keyId}`,
      description: 'Revoke an API key (permanent)',
      headers: {
        'X-API-KEY': '(your API key)',
        'Content-Type': 'application/json'
      },
      response: {
        status: 204,
        statusDescription: 'No Content',
        notes: [
          'Revocation is permanent and cannot be undone',
          'Requests using this key will return 401 Unauthorized',
          'Create a new key to replace a revoked one'
        ]
      }
    }
  },

  idempotency: {
    description: 'Idempotent request handling',
    explanation:
      'The Idempotency-Key header ensures that if a request is retried due to network issues or timeouts, ' +
      'the notification is not processed multiple times. Use a unique UUID for each notification.',
    examples: [
      {
        scenario: 'First request with key "550e8400-e29b-41d4-a716-446655440000"',
        result: 'Notification created and queued'
      },
      {
        scenario: 'Retry with same key "550e8400-e29b-41d4-a716-446655440000"',
        result: 'Returns the same notificationId (no duplicate created)'
      },
      {
        scenario: 'New request with key "550e8400-e29b-41d4-a716-446655440001"',
        result: 'New notification created'
      }
    ],
    recommendations: [
      'Generate a new UUID (v4) for each POST /notifications request',
      'Use stable, deterministic UUIDs if retrying: v5(namespace, eventId)',
      'Store the Idempotency-Key with the request so you can retry with the same key',
      'Keys are unique per tenant (different tenants can use same key)',
      'Never use timestamps for idempotency keys (they are not stable across retries)'
    ]
  },

  codeExamples: {
    javascript: `// JavaScript / Node.js Example
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

// Never hardcode API keys! Use environment variables instead
const apiKey = process.env.PULSERELAY_API_KEY;
const baseUrl = '${apiConfig.fullUrl}';

async function sendNotification(eventType, recipientEmail, eventData) {
  try {
    const response = await axios.post(\`\${baseUrl}/v1/notifications\`, {
      eventType: eventType,
      recipientEmail: recipientEmail,
      requestedChannels: 'EMAIL',
      priority: 'HIGH',
      payload: eventData
    }, {
      headers: {
        'X-API-KEY': apiKey,
        'Idempotency-Key': uuidv4()  // Always use UUID for stable idempotency
      }
    });

    console.log('Notification submitted:', response.data.notificationId);
    return response.data;
  } catch (error) {
    console.error('Error submitting notification:', error.response?.data || error.message);
    throw error;
  }
}

// Usage example
sendNotification('order_confirmation', 'user@example.com', {
  orderId: 'ORD-' + Date.now(),
  amount: 99.99,
  currency: 'USD'
});`,

    python: `# Python Example using requests
import requests
import uuid
import os

# Never hardcode API keys! Use environment variables instead
API_KEY = os.getenv('PULSERELAY_API_KEY')
BASE_URL = '${apiConfig.fullUrl}'

def send_notification(event_type, recipient_email, event_data):
    headers = {
        'X-API-KEY': API_KEY,
        'Idempotency-Key': str(uuid.uuid4()),  # Always use UUID for stable idempotency
        'Content-Type': 'application/json'
    }
    
    payload = {
        'eventType': event_type,
        'recipientEmail': recipient_email,
        'requestedChannels': 'EMAIL',
        'priority': 'HIGH',
        'payload': event_data
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/v1/notifications',
            json=payload,
            headers=headers,
            timeout=10
        )
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f'Error submitting notification: {e}')
        raise

# Usage example
send_notification('order_confirmation', 'user@example.com', {
    'orderId': 'ORD-123',
    'amount': 99.99,
    'currency': 'USD'
})`,

    curl: `# cURL Example - Never commit API keys to version control!
# Store API key in environment variable:
# export PULSERELAY_API_KEY="your_api_key_here"

curl -X POST ${apiConfig.fullUrl}/v1/notifications \\
  -H "X-API-KEY: $PULSERELAY_API_KEY" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -H "Content-Type: application/json" \\
  -d '{
    "eventType": "order_confirmation",
    "recipientEmail": "user@example.com",
    "requestedChannels": "EMAIL",
    "priority": "HIGH",
    "payload": {
      "orderId": "ORD-123",
      "amount": 99.99,
      "currency": "USD"
    }
  }'`
  }
};

export const SUPPORTED_CHANNELS = [
  {
    channel: 'EMAIL',
    icon: '📧',
    description: 'Email notifications via SMTP',
    status: 'implemented' as const,
    configRequired: true,
    supportedTemplateFields: ['subject', 'body'],
    providers: ['MockEmailProvider (dev)', 'SmtpEmailProvider (production)'],
    note: 'Configure via PULSERELAY_SMTP_* environment variables'
  },
  {
    channel: 'SMS',
    icon: '💬',
    description: 'SMS text messages',
    status: 'planned' as const,
    configRequired: true,
    supportedTemplateFields: ['body'],
    providers: [],
    note: 'Planned for future implementation (Phase 11+)'
  },
  {
    channel: 'PUSH',
    icon: '🔔',
    description: 'Push notifications',
    status: 'planned' as const,
    configRequired: true,
    supportedTemplateFields: ['title', 'body'],
    providers: [],
    note: 'Planned for future implementation (Phase 11+)'
  },
  {
    channel: 'IN_APP',
    icon: '📱',
    description: 'In-app messaging',
    status: 'planned' as const,
    configRequired: false,
    supportedTemplateFields: ['title', 'body'],
    providers: [],
    note: 'Planned for future implementation (Phase 11+)'
  }
];

export const PROVIDER_INFO = {
  security: {
    description: 'Security considerations for API usage',
    guidelines: [
      'API keys grant full access to your tenant account',
      'Never commit API keys to version control',
      'Rotate keys regularly (recommended quarterly)',
      'Use environment variables for API key storage',
      'Revoke compromised keys immediately',
      'Only send notifications through authenticated API calls',
      'Monitor API key usage in your activity logs',
      'Use different keys for different environments (dev, staging, production)'
    ]
  },

  rateLimits: {
    description: 'API rate limiting',
    limits: [
      {
        endpoint: 'POST /v1/notifications',
        limit: '1000 requests per minute',
        note: 'Per API key'
      },
      {
        endpoint: 'GET /v1/tenant/me',
        limit: '10,000 requests per minute',
        note: 'Per tenant'
      },
      {
        endpoint: 'GET /v1/notification-templates',
        limit: '1000 requests per minute',
        note: 'Per API key'
      }
    ]
  }
};
