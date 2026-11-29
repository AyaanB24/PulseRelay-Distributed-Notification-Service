# Developer Settings UI - API Key Management Integration

## Page Overview

The Developer Settings page now includes the full API Key Management component alongside existing API documentation.

### Page Layout

```
┌─ Developer Settings ─────────────────────────────────────────────────────┐
│                                                                           │
│ [Loading State or Content]                                              │
│                                                                           │
├─ Tenant Information ────────────────────────────────────────────────────┤
│ Organization: Acme Corp                                                  │
│ Contact Email: admin@acme.com                                           │
│ Tenant ID: 550e8400-e29b-41d4-a716-446655440000                        │
│ Status: ACTIVE                                                           │
│ API Base URL: https://api.pulserelay.com/v1 [Copy]                     │
│                                                                           │
├─ API Key Management ────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ API Key Management                                                  │ │
│ │                                                                     │ │
│ │ Generate New API Key                                              │ │
│ │ [Name input field]           [Generate Button]                    │ │
│ │                                                                     │ │
│ │ Your API Keys                                                      │ │
│ │ ┌─ Production Key ──────────────── [Rotate] [Revoke] ────────┐  │ │
│ │ │ Prefix: pr_live_...                                         │  │ │
│ │ │ Created: 11/29/2026  •  Last used: 11/29/2026              │  │ │
│ │ └─────────────────────────────────────────────────────────────┘  │ │
│ │                                                                     │ │
│ │ 🔒 Security Tip: Store API keys in environment variables.         │ │
│ │                Never commit them to version control.              │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
├─ API Integration ───────────────────────────────────────────────────────┤
│ [Endpoint documentation...]                                             │
│ [Code examples in JavaScript/Python/cURL...]                           │
│                                                                           │
├─ Supported Channels ────────────────────────────────────────────────────┤
│ [Channel information...]                                                │
│                                                                           │
├─ Security Guidelines ───────────────────────────────────────────────────┤
│ [Security best practices...]                                            │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

## Component Features

### 1. Generate New API Key
- Input field for key name (e.g., "Production", "Testing")
- Generate button (disabled until name entered)
- Loading state during generation

### 2. New Key Display (After Generation)
```
┌─ New API Key Created ─────────────────────────────────────┐
│ ⚠️ Save this key securely. You won't be able to see      │
│    it again.                                               │
│                                                            │
│ [pr_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx] [Copy] ✓   │
│                                                            │
│ [Close button (×)]                                        │
└──────────────────────────────────────────────────────────┘
```

**Key Points:**
- Full API key shown only once at creation
- Warning message in green alert box
- Copy-to-clipboard button for easy sharing
- Shows "Copied!" confirmation for 2 seconds
- Can be dismissed with close button

### 3. API Keys List

Each key displays:
- **Name**: User-friendly label (e.g., "Production Key")
- **Prefix**: Masked prefix showing format (e.g., `pr_live_...`)
- **Created Date**: When the key was generated
- **Last Used Date**: When the key last authenticated a request (if applicable)
- **Actions**:
  - **Rotate Button**: Generates new key, revokes old one
  - **Revoke Button**: Permanently disables the key

```
┌─ Production Key ───────────────── [Rotate ⟳] [Revoke 🗑] ┐
│ Prefix: pr_live_...                                       │
│ Created: 11/29/2026  •  Last used: 11/29/2026           │
└───────────────────────────────────────────────────────────┘
```

### 4. Empty State
When no API keys exist:
```
┌─────────────────────────────────────────────┐
│ No API keys yet. Generate one above to      │
│ get started.                                 │
└─────────────────────────────────────────────┘
```

### 5. Loading State
```
┌─────────────────────────────────────────────┐
│          ⟳ Loading API keys...              │
│                                              │
└─────────────────────────────────────────────┘
```

### 6. Error State
```
┌─ Error ────────────────────────────────────┐
│ ⚠ Failed to load API keys                  │
│                                             │
│ Message: [Error description]               │
└────────────────────────────────────────────┘
```

## User Interactions

### Generate API Key Flow
1. User enters name in input field (e.g., "Production")
2. Clicks "Generate" button
3. Component shows loading spinner
4. Backend generates new key
5. Full key displayed in green alert with warning
6. Key automatically copied to clipboard
7. User can dismiss and see masked key in list

### Rotate API Key Flow
1. User clicks "Rotate" button on existing key
2. Component shows loading on the button (spinning icon)
3. Backend generates new key and marks old as revoked
4. New key displayed with warning
5. User clicks "Copy" and "Close"
6. List updates showing new key (old key remains visible)

### Revoke API Key Flow
1. User clicks "Revoke" button
2. Confirmation dialog appears: "Are you sure? Applications will stop working."
3. User confirms
4. Component shows loading on button
5. Backend marks key as revoked
6. Key removed from list (or shown as revoked)

## API Endpoints Called

```typescript
// List all API keys
GET /v1/users/api-keys
Response: ApiKey[]

// Generate new API key
POST /v1/users/api-keys?name=Production
Response: ApiKey (with keyValue property shown once)

// Rotate API key
PUT /v1/users/api-keys/{id}
Response: ApiKey (with new keyValue shown once)

// Revoke API key
DELETE /v1/users/api-keys/{id}
Response: 204 No Content
```

## TypeScript Interface

```typescript
interface ApiKey {
  id: string;
  name: string;
  keyValue?: string;        // Only in creation/rotation response
  keyPrefix: string;        // e.g., "pr_live_..."
  createdAt: string;        // ISO 8601 format
  lastUsedAt?: string;      // ISO 8601 format
  expiresAt?: string;       // ISO 8601 format (optional)
}
```

## Styling

The component uses Tailwind CSS classes consistent with the app theme:
- **Primary Color**: Blue (#3b82f6)
- **Success Color**: Green (#10b981)
- **Error Color**: Red (#ef4444)
- **Warning Color**: Amber (#f59e0b)
- **Background**: White with slate-200 borders

### Key CSS Classes
- `.bg-green-50` / `.border-green-200` - New key alert
- `.bg-slate-50` - Generate form
- `.bg-amber-50` - Security tip
- `.hover:bg-slate-200` - Row hover state
- `.animate-spin` - Loading indicator

## Accessibility

- Form inputs labeled with `htmlFor`
- Buttons have clear action labels
- Loading states announced visually
- Error messages visible in alerts
- Keyboard navigation supported
- Color not sole means of communication

## Error Handling

| Error | Display |
|-------|---------|
| Network error | Red alert with error message |
| API error 400 | Red alert with validation error |
| API error 401 | Redirect to login |
| API error 403 | Red alert "Access denied" |
| API error 500 | Red alert "Server error" |

## Security Best Practices

Component enforces:
1. Full key shown only once
2. Masked display in lists
3. Copy to clipboard (don't reveal on hover)
4. Rotation creates new key (don't reuse old key)
5. Revocation is permanent
6. Environment variable storage warning

---

**Component Location**: `frontend/src/components/ApiKeyManagement.tsx`
**Integration**: `frontend/src/pages/DeveloperSettingsPage.tsx`
**Service**: `frontend/src/services/apiKeys.ts`
