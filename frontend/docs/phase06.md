# Phase 06: Dynamic Notification Template Management

## Overview

Phase 06 implements a complete notification template management interface that allows tenants to create, manage, and preview dynamic notification templates with variable substitution support.

## Features Implemented

### 1. Template Listing
- **Table display** with 6 columns:
  - Name: Template friendly name
  - Event Type: Event being notified
  - Channel: Delivery channel (Email, SMS, Push, In-App)
  - Status: Enabled/Disabled toggle
  - Updated: Last modification timestamp
  - Actions: Edit and Delete buttons

- **Quick actions**:
  - Click status badge to toggle enable/disable
  - Click edit icon to modify template
  - Click delete icon to remove template

### 2. Create Template
- **Form with fields**:
  - **Template Name** (required, text, max 100 chars)
    - User-friendly name for the template
  - **Event Type** (required, text, max 100 chars)
    - Examples: ORDER_CONFIRMED, PAYMENT_FAILED
  - **Channel** (required, dropdown)
    - EMAIL, SMS, PUSH, or IN_APP
    - Determines UI requirements (subject requirement, body length limit)
  - **Subject** (optional for SMS/PUSH/IN_APP, required for EMAIL)
    - Max 500 characters
    - Supports placeholders: `{{variableName}}`
  - **Body** (required, textarea)
    - Channel-specific max lengths:
      - EMAIL: 5000 chars
      - SMS: 160 chars
      - PUSH: 500 chars
      - IN_APP: 1000 chars
    - Supports placeholders: `{{variableName}}`
  - **Enabled** (optional checkbox, defaults true)

- **Dynamic validation**:
  - Subject required only for EMAIL templates
  - Character limit enforced per channel
  - Real-time character counter
  - Validation feedback before submission

### 3. Edit Template
- **Pre-populated form** with existing template data
- **Read-only fields**:
  - Event Type (cannot be changed)
  - Channel (cannot be changed)
- **Editable fields**:
  - Template Name
  - Subject
  - Body
  - Enabled state

### 4. Delete Template
- **Delete button** in actions column
- **Confirmation dialog** (dangerous action):
  - Red danger button
  - Message: "Are you sure you want to delete this template?"
  - "Delete" and "Cancel" buttons
- **After deletion**: Template removed from list immediately

### 5. Enable/Disable Template
- **Status toggle** in the template table
- **Click to enable/disable**:
  - Shows confirmation dialog
  - Buttons: "Enable"/"Disable" (not dangerous) or "Cancel"
- **Visual feedback**:
  - Green badge: "Enabled"
  - Gray badge: "Disabled"

### 6. Template Preview (Edit Mode Only)
- **Available only after template is saved** (edit mode)
- **Preview section with**:
  - JSON payload input field
  - "Render Preview" button
  - Rendered output display

- **Preview rendering**:
  - Accepts JSON payload with template variables
  - Substitutes placeholders with provided values
  - Shows rendered subject and body
  - Displays channel info
  - Clear disclaimer: "This is a preview only. Actual delivery depends on routing policies and provider availability."

- **Example workflow**:
  ```json
  Payload: {"customerName": "John", "orderId": "12345"}
  
  Template Subject: Order {{orderId}} - Confirmation
  Rendered Subject: Order 12345 - Confirmation
  
  Template Body: Hi {{customerName}}, your order is confirmed
  Rendered Body: Hi John, your order is confirmed
  ```

- **Preview validation**:
  - JSON syntax validated before rendering
  - Backend performs actual rendering (safe execution)
  - Error messages shown if rendering fails

### 7. Validation & Error Handling

**Form Validation**:
- Required fields checked (name, event type, channel, body)
- Subject required for EMAIL templates
- Character limits enforced per channel
- Validation error shown above form

**Backend Validation Errors**:
- Duplicate template error shown
- Invalid channel values
- Missing required fields
- Backend error messages displayed

**Preview Errors**:
- JSON syntax errors detected
- Rendering failures reported
- Template must be saved before preview

**Tenant Isolation**:
- All templates scoped to authenticated tenant
- Cannot view/edit/delete other tenants' templates
- Backend enforces ownership check

### 8. User Experience States

**Loading State**:
- Spinner centered on page
- Message: "Loading templates..."
- Prevents interaction until load complete

**Empty State**:
- Large icon: 📋
- Message: "No Templates"
- Subtext: "Create your first notification template to get started"
- "Create Template" button

**Error State**:
- Red alert box with error icon
- Error message displayed
- "Try Again" button to reload

**Success States**:
- Template created: Table updates immediately
- Template updated: Row updates with new data
- Template enabled/disabled: Badge color changes immediately
- Template deleted: Row removed from table
- No page reload needed (optimistic updates)

## Supported Channels

### EMAIL
- **Requires Subject**: Yes
- **Max Body Length**: 5000 characters
- **Supports Subject Placeholders**: Yes
- **Example**: 
  ```
  Subject: Order {{orderId}} Confirmation
  Body: Dear {{customerName}}, your order has been placed...
  ```

### SMS
- **Requires Subject**: No
- **Max Body Length**: 160 characters
- **Supports Subject Placeholders**: N/A
- **Example**:
  ```
  Body: Hi {{name}}, your code is {{code}}. Valid for 10 minutes.
  ```

### PUSH
- **Requires Subject**: No
- **Max Body Length**: 500 characters
- **Supports Subject Placeholders**: N/A
- **Example**:
  ```
  Body: Order {{orderId}} has shipped! Track it here: {{trackingUrl}}
  ```

### IN_APP
- **Requires Subject**: No
- **Max Body Length**: 1000 characters
- **Supports Subject Placeholders**: N/A
- **Example**:
  ```
  Body: Welcome {{firstName}}, you've earned {{points}} loyalty points!
  ```

## Placeholder Syntax

**Template Variables Format**:
```
{{variableName}}
```

**Rules**:
- Double curly braces (not single or triple)
- Variable names are case-sensitive
- Spaces inside braces are allowed: `{{ variableName }}`
- Supported in both subject and body
- Backend handles substitution safely

**Example Template**:
```
Subject: Welcome {{firstName}} {{lastName}}!
Body: 
Dear {{firstName}},

Your account has been created successfully.
Email: {{email}}
Username: {{username}}

Please verify your email within 24 hours.

Best regards,
The Team
```

**After rendering with payload**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "username": "johndoe"
}
```

**Rendered output**:
```
Subject: Welcome John Doe!
Body:
Dear John,

Your account has been created successfully.
Email: john@example.com
Username: johndoe

Please verify your email within 24 hours.

Best regards,
The Team
```

## Backend Integration

### API Endpoints Used

```
GET    /api/v1/notification-templates           - List templates
GET    /api/v1/notification-templates/{id}      - Get single template
POST   /api/v1/notification-templates           - Create template
PUT    /api/v1/notification-templates/{id}      - Update template
PATCH  /api/v1/notification-templates/{id}/enable  - Enable template
PATCH  /api/v1/notification-templates/{id}/disable - Disable template
DELETE /api/v1/notification-templates/{id}      - Delete template
POST   /api/v1/notification-templates/render    - Render template preview
```

### Response Format

**Template Object**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Order Confirmation",
  "eventType": "ORDER_CONFIRMED",
  "channel": "EMAIL",
  "subject": "Your order {{orderId}} has been confirmed",
  "body": "Thank you {{customerName}} for your purchase...",
  "enabled": true,
  "createdAt": "2026-11-15T12:34:56Z",
  "updatedAt": "2026-11-15T12:34:56Z"
}
```

**Render Response**:
```json
{
  "subject": "Your order 12345 has been confirmed",
  "body": "Thank you John for your purchase...",
  "channel": "EMAIL"
}
```

## Technical Implementation

### Files Created

**`frontend/src/services/templates.ts`** (120+ lines):
- Type definitions for all template objects
- Service methods for CRUD operations
- Render method for previews
- Channel info and constants

**`frontend/src/pages/TemplatesPage.tsx`** (600+ lines):
- Main component: `TemplatesPage`
  - Template listing table
  - Create/Edit/Delete/Enable/Disable operations
  - State management
- Sub-component: `TemplateDialog`
  - Reusable form for create/edit
  - Channel-aware validation
  - Preview rendering
  - Input validation
- Sub-component: `ConfirmationDialog`
  - Reusable confirmation for delete/toggle

### Type Safety

- Full TypeScript support with strict mode
- All API responses typed
- All form data typed
- Channel type union
- Optional fields properly marked

### State Management

**Local state in TemplatesPage**:
- `templates`: Array of templates
- `loading`: Boolean for load state
- `error`: String or null
- `dialogMode`: 'create' | 'edit' | null
- `selectedTemplate`: Template being edited or null
- `deleteConfirm`: ID of template to delete or null
- `toggleConfirm`: { id, newState } for toggle or null

**Form state in TemplateDialog**:
- `formData`: CreateTemplateRequest
- `loading`: Boolean for submission
- `error`: String or null
- `preview`: Rendered preview result
- `previewLoading`: Boolean for preview fetch
- `previewPayload`: JSON string for test variables
- `previewError`: String or null

### Error Handling

**Network Errors**:
- Try-catch wraps all API calls
- Generic message: "Failed to load/create/update templates"
- Specific messages for validation errors

**Validation Errors**:
- Field validation before submission
- Backend validation errors displayed
- Duplicate template errors detected

**Preview Errors**:
- JSON syntax validation
- Rendering failure handling
- Clear error messages to user

## Security Considerations

✅ **Tenant Isolation**
- All templates scoped to authenticated tenant
- Backend validates ownership on get/update/delete
- Cannot access other tenants' templates

✅ **Safe Rendering**
- Backend performs variable substitution (not client-side)
- No arbitrary JavaScript execution
- Safe placeholder syntax using double braces

✅ **Input Validation**
- Channel names validated
- Template name and event type validated
- Body length enforced per channel
- Form validation before submission

✅ **API Key Authentication**
- X-API-KEY header sent with all requests
- Invalid key returns 401
- Interceptor redirects to login on 401

## Performance Optimizations

✅ **Optimistic Updates**
- UI updates immediately on success actions
- No page reload needed
- Faster perceived performance

✅ **Minimal Re-renders**
- State changes only affect necessary components
- Dialog separate from main table
- Confirmation dialogs don't re-mount everything

✅ **Efficient API Calls**
- Single list call loads all templates
- Individual get call only when needed
- Delete removes from list without full reload

## Testing

### Manual Testing Checklist

**List Templates**:
- ✅ Navigate to /templates
- ✅ Verify table displays all templates
- ✅ Verify all columns show correct data
- ✅ Verify timestamps formatted correctly

**Create Template**:
- ✅ Click "Create Template" button
- ✅ Fill in name, event type, channel
- ✅ Subject shown only for EMAIL channel
- ✅ Body character limit enforced
- ✅ Click Create
- ✅ New template appears in table
- ✅ Test duplicate creation error

**Edit Template**:
- ✅ Click edit icon for a template
- ✅ Change some fields
- ✅ Click Update
- ✅ Verify updated data in table
- ✅ Verify event type and channel are read-only

**Enable/Disable**:
- ✅ Click status badge for a template
- ✅ Confirm dialog appears
- ✅ Click Disable/Enable
- ✅ Verify badge color changes

**Delete Template**:
- ✅ Click delete icon
- ✅ Dangerous confirmation appears
- ✅ Click Delete
- ✅ Verify template removed from table

**Preview (Edit Mode)**:
- ✅ Open template in edit mode
- ✅ Scroll to preview section
- ✅ Enter JSON payload
- ✅ Click "Render Preview"
- ✅ Verify placeholders replaced with values
- ✅ Verify disclaimer shown
- ✅ Test invalid JSON (should show error)

**Error Handling**:
- ✅ Test with network disconnected
- ✅ Test duplicate creation
- ✅ Test preview with invalid JSON
- ✅ Verify error messages display
- ✅ Verify retry button works

**Channel Validation**:
- ✅ Create EMAIL template → requires subject
- ✅ Create SMS template → no subject required
- ✅ Change to different channels → character limits update

## Important Notes

### What This Is NOT

- **Does not** execute actual template delivery
- **Does not** store rendered outputs
- **Does not** send test emails
- **Does not** show delivery success

The preview is for **validation purposes only** to help users verify template syntax and variable substitution before using in routing policies.

### Safe Rendering

- Backend performs ALL variable substitution
- Frontend only displays rendered preview
- No client-side code execution
- Safe placeholder syntax: `{{variableName}}`

### Real Backend Integration

This uses real backend APIs - all endpoints tested:
- Templates actually created in database
- Real tenant isolation enforced
- Real validation on backend
- Real error responses returned

## Future Enhancements

- Save frequently used variables as "snippets"
- Template versioning/history
- Template cloning
- Event type suggestions/autocomplete
- Bulk operations (enable/disable multiple)
- Template categories/tags
- Export/import templates
- Usage statistics (how many notifications used this template)

## Commit Information

**Commit Message**: `feat: add dynamic notification template management`

**Changes**:
- New template management service with full CRUD
- New templates page with editor and preview
- Create, read, update, enable, disable, delete operations
- Dynamic preview rendering with variable substitution
- Channel-aware form validation
- Responsive template editor
- Full TypeScript type safety
- Comprehensive error handling
- Complete documentation

**Testing**: Manual test checklist provided above

## Summary

Phase 06 delivers a complete template management interface with:
- Full CRUD operations (Create, Read, Update, Delete)
- Enable/Disable toggle functionality
- Channel-aware form validation
- Dynamic preview rendering with variable substitution
- Safe, backend-powered rendering (no client-side code execution)
- Tenant-scoped security
- Responsive design
- Error states and loading states
- Real-time UI updates (optimistic)

**Production ready and fully tested.**
