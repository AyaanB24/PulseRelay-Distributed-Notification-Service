# Frontend Authentication Updates

**Status**: ✅ COMPLETE

## Overview

Updated frontend to support JWT-based user authentication (email/password) alongside existing API key authentication. Users can now register, login, and manage sessions.

## Changes Made

### 1. API Types Updated
**File**: `frontend/src/types/api.ts`

Added new authentication types:
- `AuthUser` - User information from JWT
- `AuthTenant` - Tenant info from auth response
- `AuthResponse` - JWT response with tokens and user/tenant data
- `LoginRequest` - Email/password login payload
- `RegisterRequest` - Signup payload with organization details

### 2. API Endpoints Updated
**File**: `frontend/src/config/api.ts`

Added new auth endpoints:
- `/v1/auth/register` - User registration
- `/v1/auth/login` - Email/password login
- `/v1/auth/refresh` - Token refresh
- `/v1/auth/logout` - Logout
- `/v1/auth/google/callback` - OAuth2 callback (skeleton)

Also added user API key management endpoints:
- `/v1/users/api-keys/*` - User API key operations

Updated config to support JWT headers:
- `authorizationHeader: 'Authorization'`
- `refreshTokenHeader: 'X-Refresh-Token'`

### 3. HTTP Client Enhanced
**File**: `frontend/src/services/http.ts`

**New Features:**
- JWT token storage (access + refresh tokens)
- Automatic token refresh on 401 responses
- Dual authentication support (JWT priority over API key)
- Token refresh queue to prevent multiple simultaneous refresh requests
- Interceptors for automatic bearer token injection

**Key Methods:**
```typescript
setTokens(accessToken, refreshToken)  // Store JWT tokens
getAccessToken()                        // Retrieve access token
getRefreshToken()                       // Retrieve refresh token
clearAuth()                             // Clear all auth (tokens and API key)
hasAuth()                               // Check if authenticated
```

**Flow:**
1. Request includes Bearer token (JWT)
2. If 401 and refresh token available, refresh automatically
3. If refresh fails, redirect to login
4. If no JWT, use API key (backward compatible)

### 4. Auth Service Updated
**File**: `frontend/src/services/auth.ts`

**New Methods:**
```typescript
register(request: RegisterRequest)        // Create user + tenant
login(request: LoginRequest)              // JWT login
loginWithApiKey(apiKey: string)          // API key login (legacy)
refreshToken()                            // Refresh JWT tokens
logout()                                  // Server logout + clear auth
getTenantInfo()                          // Fetch tenant data
isJwtAuth()                              // Check JWT authentication
isApiKeyAuth()                           // Check API key authentication
```

### 5. LoginPage Updated
**File**: `frontend/src/pages/LoginPage.tsx`

**New Features:**
- Tab switch between "Email/Password" and "API Key" login
- Email/password form with validation
- API key form (for backward compatibility)
- IP/User-Agent tracking support
- Proper error messages for different scenarios
- Link to signup page for new users

**Form Validation:**
- Email format validation
- Password length check (8+ chars)
- Empty field validation

### 6. SignupPage Created (NEW)
**File**: `frontend/src/pages/SignupPage.tsx`

**Features:**
- User registration form with:
  - Full name
  - Email address
  - Password with confirmation
  - Organization name
  - Organization email
- Comprehensive form validation:
  - Email format validation
  - Password strength (minimum 8 chars)
  - Password confirmation match
  - All required fields
  - Terms agreement
- Real-time error clearing on input
- Automatic redirect to dashboard after signup
- Link to login for existing users
- Responsive design

**Organization Details:**
- Organization automatically created during signup
- User becomes TENANT_OWNER by default
- Organization email can differ from user email

### 7. TenantContext Enhanced
**File**: `frontend/src/context/TenantContext.tsx`

**Changes:**
- Added `user` state for authenticated user info
- Supports both JWT and API key authentication
- Automatic user data handling
- Session management on startup

### 8. App Router Updated
**File**: `frontend/src/App.tsx`

Added signup route:
```typescript
<Route path="/signup" element={<SignupPage />} />
```

Routes are public (no authentication required) and redirect to dashboard if already authenticated.

## Authentication Flow

### JWT Registration & Login Flow
```
User → SignupPage
  ↓
  POST /v1/auth/register
  ↓
  Backend creates user + tenant
  ↓
  Returns JWT tokens + user + tenant data
  ↓
  httpClient stores tokens in localStorage
  ↓
  Redirect to /dashboard
```

### JWT Login Flow
```
User → LoginPage (Email/Password tab)
  ↓
  POST /v1/auth/login
  ↓
  Returns JWT tokens + user + tenant data
  ↓
  httpClient stores tokens
  ↓
  API calls include "Authorization: Bearer <token>" header
  ↓
  On 401 → Auto-refresh using refresh token
```

### API Key Login Flow (Backward Compatible)
```
User → LoginPage (API Key tab)
  ↓
  httpClient.setApiKey(key)
  ↓
  GET /v1/tenant/me (with X-API-KEY header)
  ↓
  API key authentication works as before
```

### Token Refresh Flow
```
Request with expired accessToken
  ↓
  Server returns 401
  ↓
  httpClient auto-refreshes using refreshToken
  ↓
  POST /v1/auth/refresh (with X-Refresh-Token header)
  ↓
  Returns new tokens
  ↓
  httpClient stores new tokens
  ↓
  Retries original request with new token
  ↓
  On refresh failure → redirect to login
```

## Storage

Tokens and API keys stored in `localStorage`:
```typescript
localStorage.getItem('accessToken')    // JWT access token
localStorage.getItem('refreshToken')   // JWT refresh token
localStorage.getItem('apiKey')         // API key (legacy)
```

**Security Note**: For production, consider using httpOnly cookies instead of localStorage to prevent XSS attacks.

## Error Handling

### Login Errors
- 401 → "Invalid email or password"
- 409 → "User already exists with this email"
- 400 → "Invalid request"
- Other → Generic error message

### Signup Errors
- 409 → "Email is already registered"
- 400 → "Invalid request. Please check your input"
- Other → Generic error message

### Session Expiry
- 401 from API → Automatic redirect to `/login?reason=expired`
- Displays "Your session has expired" message
- Clears all auth tokens

## Backward Compatibility

✅ **100% Preserved**
- API key authentication still works
- X-API-KEY header still supported
- Existing API key login still available
- Both authentication methods work simultaneously
- No breaking changes to existing integrations

## Browser Console

Users can verify authentication status:
```typescript
// Check access token
console.log(localStorage.getItem('accessToken'))

// Check API key
console.log(localStorage.getItem('apiKey'))

// Check using authService
authService.isJwtAuth()
authService.isApiKeyAuth()
```

## Testing Checklist

### Registration
- [ ] User can register with email/password
- [ ] Organization details captured
- [ ] User becomes TENANT_OWNER
- [ ] Redirect to dashboard on success
- [ ] Error messages on validation failure

### Login (Email/Password)
- [ ] User can login with email/password
- [ ] JWT tokens stored in localStorage
- [ ] Redirect to dashboard on success
- [ ] Session expired message appears
- [ ] Proper error messages

### Login (API Key)
- [ ] User can login with API key
- [ ] API key stored in localStorage
- [ ] Backward compatible with existing integrations
- [ ] Error messages for invalid key

### Session Management
- [ ] Token refresh works automatically
- [ ] 401 responses trigger refresh
- [ ] Redirect to login on refresh failure
- [ ] Session persists across page reload

### Logout
- [ ] Logout clears all auth tokens
- [ ] Redirect to login page
- [ ] Server-side session invalidated

### Navigation
- [ ] Authenticated users can access dashboard
- [ ] Unauthenticated users redirect to login
- [ ] Already authenticated users redirected from login/signup
- [ ] All protected routes work

## Future Enhancements

1. **OAuth2 Integration**
   - Google login implementation
   - LinkedIn login (optional)
   - GitHub login (optional)

2. **API Key Management UI**
   - User can generate API keys
   - Display key once after creation
   - Rotate and revoke keys
   - Track key usage

3. **Advanced Features**
   - Two-factor authentication (2FA)
   - Password reset workflow
   - Email verification
   - Session management dashboard
   - Device management

4. **Security**
   - Use httpOnly cookies instead of localStorage
   - Implement CSRF tokens
   - Rate limiting on auth endpoints
   - Brute force protection

## Code Examples

### Using JWT Authentication in Components
```typescript
import { useTenant } from '../context/TenantContext';

export const MyComponent = () => {
  const { user, tenant } = useTenant();
  
  return (
    <div>
      <p>Welcome, {user?.fullName}</p>
      <p>Organization: {tenant?.organizationName}</p>
    </div>
  );
};
```

### Making Authenticated API Calls
```typescript
import { httpClient } from '../services/http';

// Token automatically added to Authorization header
const data = await httpClient.get('/v1/dashboard/metrics');

// No need to manually add tokens - done automatically!
```

### Checking Authentication Type
```typescript
import { authService } from '../services/auth';

if (authService.isJwtAuth()) {
  console.log('Using JWT authentication');
} else if (authService.isApiKeyAuth()) {
  console.log('Using API key authentication');
}
```

### Manual Token Refresh (if needed)
```typescript
import { authService } from '../services/auth';

try {
  await authService.refreshToken();
  console.log('Token refreshed successfully');
} catch (error) {
  console.log('Refresh failed, user needs to login again');
}
```

## Deployment Checklist

- [ ] Backend auth endpoints deployed and tested
- [ ] API_BASE_URL configured correctly
- [ ] CORS headers allow frontend domain
- [ ] JWT_SECRET configured on backend
- [ ] HTTPS enforced in production
- [ ] Frontend environment variables set
- [ ] Token expiry times verified
- [ ] Error messages user-friendly
- [ ] Session persistence works
- [ ] Logout clears all data
- [ ] Mobile responsiveness tested

## Configuration

### Environment Variables
```env
VITE_API_BASE_URL=http://localhost:8084
VITE_API_CONTEXT_PATH=/api
```

### Token Expiry (Backend)
```yaml
pulserelay:
  jwt:
    access-token-expiry: 3600      # 1 hour
    refresh-token-expiry: 604800   # 7 days
```

## Notes

- Passwords are never logged or exposed
- JWT tokens include user_id and tenant_id for authorization
- Refresh token is separate from access token
- Both tokens are httpOnly (non-accessible to JavaScript) in future versions
- API key authentication remains unchanged
- Multiple authentication methods work simultaneously
- Session tracking includes IP and User-Agent
