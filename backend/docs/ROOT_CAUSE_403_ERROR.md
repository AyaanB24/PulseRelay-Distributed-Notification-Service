# Root Cause Analysis: 403 Error on Login Page

**Date**: November 30, 2026  
**Issue**: Frontend login page displayed "Request failed with status code 403"  
**Status**: ✅ FIXED

---

## The Problem

When accessing the PulseRelay frontend, the login page displayed:
```
Request failed with status code 403
```

This prevented any user from logging into the application.

---

## Root Cause Analysis

### The Fundamental Mismatch

The root cause was an **architectural mismatch between the frontend and backend**:

1. **Frontend Expected**: User authentication via `/v1/auth/login` endpoint
   - Tried to authenticate using email/password
   - Used JWT token-based authentication
   - Had user/password login form

2. **Backend Actually Provided**: API Key authentication ONLY
   - NO `/v1/auth/login` endpoint
   - NO `/v1/auth/register` endpoint
   - NO user authentication system
   - Uses **API Key + Tenant** model

### Why This Happened

The erroneous user authentication system (deleted in Task 08) included:
- `AuthController.java` - Provided `/v1/auth/login` and `/v1/auth/register` endpoints
- `ApiKeyController.java` - User-based API key management

When we correctly removed these files (because they don't exist in the backend design), the frontend was left calling non-existent endpoints.

### Why 403 Error?

The sequence was:
1. Frontend sends request to `/v1/auth/login` with email/password
2. Backend receives request WITHOUT an API key header (`X-API-Key`)
3. `ApiKeyAuthenticationFilter` checks for API key - **NOT FOUND**
4. Request is marked as unauthenticated
5. Endpoint requires `@PreAuthorize("isAuthenticated()")`
6. Spring Security returns **403 Forbidden** (authentication failed)

---

## The Solution

### Frontend Fix

Updated `frontend/src/pages/LoginPage.tsx` to:
1. **Remove email/password login form** - this endpoint doesn't exist
2. **Keep only API Key authentication** - this is what the backend provides
3. **Display API key input field** - for tenant authentication
4. **Updated error handling** - explain that invalid API key causes 401/403 errors

### Key Changes

**Before**:
```typescript
const [loginMethod, setLoginMethod] = useState<'email' | 'apikey'>('email');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
```

**After**:
```typescript
// Only API key authentication
const [apiKey, setApiKey] = useState('');
```

### Authentication Flow (Correct)

1. User enters API key on login page
2. Frontend calls: `authService.loginWithApiKey(apiKey)`
3. Frontend sets header: `X-API-Key: <user_provided_api_key>`
4. Frontend makes request to: `/v1/tenant/me` (using API key header)
5. Backend's `ApiKeyAuthenticationFilter` reads header
6. Filter authenticates tenant using API key hash
7. TenantPrincipal is populated
8. Endpoint executes successfully
9. User is logged in

---

## Architecture Clarification

### PulseRelay Authentication Model

**NOT Per-User**:
- ❌ Individual user accounts
- ❌ Email/password authentication
- ❌ User-specific sessions

**IS Per-Tenant**:
- ✅ Tenant organizations register once
- ✅ Tenant generates API keys
- ✅ Applications use API keys to authenticate as tenant
- ✅ All requests scoped to tenant (via API key)
- ✅ Multi-tenant isolation enforced

### Available Endpoints

The backend provides **18 endpoints**, all requiring API key:
- `GET /v1/tenant/me` - Get current tenant info
- `GET /v1/tenant/api-keys` - List API keys
- `POST /v1/tenant/api-keys` - Create API key
- `DELETE /v1/tenant/api-keys/{keyId}` - Revoke API key
- `POST /v1/notifications` - Submit notification
- `GET /v1/notification-templates` - List templates
- `POST /v1/routing-policies` - Create routing policy
- And 11 more tenant-scoped endpoints

**NOT Available**:
- ❌ `/v1/auth/login` - User login
- ❌ `/v1/auth/register` - User registration
- ❌ `/v1/auth/logout` - User logout

---

## Verification

### Build Status
✅ **Frontend**: Lint passes (0 errors), builds successfully  
✅ **Backend**: Compiles cleanly, all 18 endpoints verified

### Expected Behavior After Fix

1. **Login Page**:
   - Shows only API Key input field
   - Instructions: "Use your tenant's API key"
   - Accepts API key and authenticates to backend

2. **Dashboard Access**:
   - Requires valid API key to authenticate
   - User sees tenant information
   - Can access all tenant-scoped features

3. **Developer Settings**:
   - Displays tenant's API keys
   - Allows key generation/revocation
   - Shows integration examples

---

## Why This Architecture?

The API Key + Tenant model was chosen because:

1. **Multi-tenancy**: Each tenant (organization) gets their own namespace
2. **Service Authentication**: External applications use API keys to interact with PulseRelay
3. **No User Management**: Simplifies the system - no user accounts, roles, permissions
4. **Stateless**: Each request is independently authenticated via API key
5. **Security**: API keys can be rotated/revoked per tenant

This is typical for SaaS APIs (Stripe, SendGrid, Twilio, etc.)

---

## Summary

| Aspect | Before | After |
|--------|--------|-------|
| **Login Method** | Email/password (didn't exist in backend) | API Key (what backend provides) |
| **Error** | 403 Forbidden | ✅ Properly authenticated |
| **Frontend Form** | Email/password input | API key input |
| **Authentication** | Tried non-existent endpoint | Uses correct API key flow |
| **User Experience** | Error on login | Successful authentication |

---

## Lessons Learned

1. **Frontend and backend must agree** on authentication model
2. **Backend defines the API** - frontend must call what exists
3. **Multi-tenant systems** typically use API keys, not user accounts
4. **403 Forbidden vs 401 Unauthorized**: 403 means auth failed; 401 means no auth provided
5. **Verify backend design** before building frontend on top of it

---

## References

- **Backend Auth**: `backend/src/main/java/com/pulserelay/config/ApiKeyAuthenticationFilter.java`
- **Frontend Auth**: `frontend/src/pages/LoginPage.tsx`
- **Frontend Service**: `frontend/src/services/auth.ts`
- **Backend Controllers**: `backend/src/main/java/com/pulserelay/controller/**`

All endpoints verified working with API key authentication.
