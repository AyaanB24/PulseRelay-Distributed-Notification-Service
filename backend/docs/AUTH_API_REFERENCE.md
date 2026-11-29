# Authentication API Reference

## Overview

The PulseRelay backend now supports JWT-based user authentication alongside the existing API key authentication. This guide covers all authentication endpoints and their usage.

## Base URL

```
http://localhost:8084/api (development)
https://api.pulserelay.com (production)
```

## Public Endpoints (No Authentication Required)

### 1. User Registration

```http
POST /v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "fullName": "John Doe",
  "organizationName": "Acme Corp",
  "organizationEmail": "admin@acme.com"
}
```

**Response** (201 Created):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "status": "ACTIVE"
  },
  "tenant": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "organizationName": "Acme Corp",
    "status": "ACTIVE"
  },
  "roles": ["TENANT_OWNER"]
}
```

**Error** (409 Conflict):
```json
{
  "error": "User already exists with this email",
  "status": 409
}
```

### 2. User Login

```http
POST /v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response** (200 OK):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe",
    "status": "ACTIVE"
  },
  "tenant": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "organizationName": "Acme Corp",
    "status": "ACTIVE"
  },
  "roles": ["TENANT_OWNER"]
}
```

**Error** (401 Unauthorized):
```json
{
  "error": "Invalid credentials",
  "status": 401
}
```

### 3. Refresh Access Token

```http
POST /v1/auth/refresh
X-Refresh-Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response** (200 OK):
Same as login response with new access token

**Error** (401 Unauthorized):
```json
{
  "error": "Invalid refresh token",
  "status": 401
}
```

## Protected Endpoints (Require JWT Bearer Token)

### Authorization Header Format
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Logout

```http
POST /v1/auth/logout
Authorization: Bearer <access_token>
```

**Response** (204 No Content):
No body, session is invalidated

### 5. List API Keys

```http
GET /v1/users/api-keys
Authorization: Bearer <access_token>
```

**Response** (200 OK):
```json
[
  {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "name": "Production Key",
    "keyPrefix": "pr_abcd****wxyz",
    "createdAt": "2026-11-29T10:00:00",
    "lastUsedAt": "2026-11-29T15:30:00",
    "expiresAt": "2027-11-29T10:00:00"
  }
]
```

### 6. Generate New API Key

```http
POST /v1/users/api-keys?name=My%20API%20Key
Authorization: Bearer <access_token>
```

**Response** (201 Created):
```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "name": "My API Key",
  "keyValue": "pr_<64-char-random-string>",
  "keyPrefix": "pr_abcd****wxyz",
  "createdAt": "2026-11-29T10:00:00",
  "lastUsedAt": null,
  "expiresAt": "2027-11-29T10:00:00"
}
```

⚠️ **Important**: The `keyValue` is only shown once. Store it securely.

### 7. Rotate API Key

```http
PUT /v1/users/api-keys/770e8400-e29b-41d4-a716-446655440002
Authorization: Bearer <access_token>
```

**Response** (200 OK):
Returns new API key (old one is revoked). Same response as generate.

### 8. Revoke API Key

```http
DELETE /v1/users/api-keys/770e8400-e29b-41d4-a716-446655440002
Authorization: Bearer <access_token>
```

**Response** (204 No Content):
API key is immediately revoked and cannot be used.

## Token Structure

### Access Token Claims
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "email": "user@example.com",
  "iat": 1699521600,
  "exp": 1699525200
}
```

### Refresh Token Claims
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "iat": 1699521600,
  "exp": 1700126400
}
```

## Token Expiry

- **Access Token**: 1 hour
- **Refresh Token**: 7 days
- **API Key**: 1 year (auto-renewed)

When access token expires:
1. Use refresh token to get new access token
2. If refresh token also expired, user must login again

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request format",
  "status": 400
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required",
  "status": 401
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions",
  "status": 403
}
```

### 404 Not Found
```json
{
  "error": "Resource not found",
  "status": 404
}
```

### 409 Conflict
```json
{
  "error": "Resource already exists",
  "status": 409
}
```

### 500 Internal Server Error
```json
{
  "error": "An unexpected error occurred",
  "status": 500
}
```

## Examples

### JavaScript/TypeScript with Fetch

```typescript
// Registration
const registerResponse = await fetch('/api/v1/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePassword123!',
    fullName: 'John Doe',
    organizationName: 'Acme Corp',
    organizationEmail: 'admin@acme.com'
  })
});

const data = await registerResponse.json();
localStorage.setItem('accessToken', data.accessToken);
localStorage.setItem('refreshToken', data.refreshToken);

// Login
const loginResponse = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePassword123!'
  })
});

const loginData = await loginResponse.json();
localStorage.setItem('accessToken', loginData.accessToken);
localStorage.setItem('refreshToken', loginData.refreshToken);

// Protected request
const listKeysResponse = await fetch('/api/v1/users/api-keys', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
});

// Token refresh
const refreshResponse = await fetch('/api/v1/auth/refresh', {
  method: 'POST',
  headers: {
    'X-Refresh-Token': localStorage.getItem('refreshToken')
  }
});

const refreshData = await refreshResponse.json();
localStorage.setItem('accessToken', refreshData.accessToken);

// Logout
await fetch('/api/v1/auth/logout', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
  }
});
localStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');
```

### React Hook Example

```typescript
import { useCallback, useState } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) throw new Error('Login failed');

    const data = await response.json();
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }, []);

  return { user, login, logout };
};
```

## Security Best Practices

1. **Store tokens securely**
   - Use httpOnly cookies (server-side recommended)
   - If using localStorage, beware of XSS attacks
   - Never expose tokens in URL query parameters

2. **Refresh token rotation**
   - Request new access token before expiry
   - Use refresh token only once per refresh
   - Consider implementing refresh token rotation

3. **API Key handling**
   - Display API key only once
   - Rotate keys periodically
   - Revoke unused keys
   - Never commit keys to version control

4. **HTTPS enforcement**
   - Always use HTTPS in production
   - Use Secure flag for cookies
   - Use SameSite attribute for cookies

5. **Rate limiting**
   - Implement rate limiting on auth endpoints
   - Consider exponential backoff for retries
   - Log failed authentication attempts

## Backward Compatibility

Existing API key authentication remains unchanged:

```http
GET /v1/tenant/me
X-API-KEY: pr_<your-api-key>
```

Both JWT and API key authentication work simultaneously.

## Notes

- Passwords must be minimum 8 characters
- Email must be unique across the system
- One user can have multiple roles in one tenant
- Tenant ID is included in JWT for authorization
- All timestamps are UTC
