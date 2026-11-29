# Next Actions - Phase 13 Part 2

## 📋 Immediate Next Steps

### 1. Verify Current State
Run these commands to confirm everything is working:

```bash
# Backend compilation
cd backend
mvn clean compile -q

# Frontend build
cd ../frontend
npm run build

# Check no TypeScript errors
npm run build 2>&1 | grep -i error
```

**Expected Result**: Both commands complete with no errors.

---

## 🎯 Phase 13 Part 2 - Frontend API Integration

### Task 1: Connect DashboardPage to Backend (Priority: HIGH)

**File**: `frontend/src/pages/DashboardPage.tsx`

**What to do**:
1. Update `dashboardService.getMetrics()` to call `GET /v1/dashboard/metrics`
2. Update `dashboardService.getRecentNotifications()` to call `GET /v1/dashboard/recent`
3. Update `dashboardService.getStatusDistribution()` to call `GET /v1/dashboard/status-distribution`
4. Add error handling with retry button
5. Add loading skeletons while data loads

**Expected Result**: Dashboard shows real data from backend with metrics, charts, and recent activity.

---

### Task 2: Connect NotificationsPage to Backend (Priority: HIGH)

**File**: `frontend/src/pages/NotificationsPage.tsx`

**What to do**:
1. Create form for notification submission with fields:
   - Event Type
   - Recipient (email/phone/userId)
   - Channels (EMAIL, SMS, PUSH)
   - Payload (JSON)
   - Idempotency Key (auto-generate UUID)
2. `POST /v1/notifications` with idempotency key header
3. Display success message with notification ID
4. Show notifications list from `GET /v1/dashboard/notifications`
5. Add filters (status, event type)
6. Add pagination

**Expected Result**: Users can submit notifications and see delivery status.

---

### Task 3: Connect TemplatesPage to Backend (Priority: MEDIUM)

**File**: `frontend/src/pages/TemplatesPage.tsx`

**What to do**:
1. Create template CRUD UI:
   - Form for creating templates (name, event type, channel, subject, body)
   - List templates with edit/delete buttons
   - Enable/disable toggle
2. Connect endpoints:
   - `POST /v1/notification-templates` - Create
   - `GET /v1/notification-templates` - List
   - `PUT /v1/notification-templates/{id}` - Update
   - `DELETE /v1/notification-templates/{id}` - Delete
   - `PATCH /v1/notification-templates/{id}/enable` - Toggle
3. Add form validation
4. Add error handling

**Expected Result**: Users can manage notification templates.

---

### Task 4: Connect PoliciesPage to Backend (Priority: MEDIUM)

**File**: `frontend/src/pages/PoliciesPage.tsx`

**What to do**:
1. Create policy CRUD UI:
   - Form for creating policies (name, event type, channels, priority rules)
   - List policies with edit/delete buttons
   - Enable/disable toggle
2. Connect endpoints:
   - `POST /v1/routing-policies` - Create
   - `GET /v1/routing-policies` - List
   - `PUT /v1/routing-policies/{id}` - Update
   - `DELETE /v1/routing-policies/{id}` - Delete
   - `PATCH /v1/routing-policies/{id}/enable` - Toggle
3. Add form validation
4. Add error handling

**Expected Result**: Users can manage routing policies.

---

### Task 5: Add Loading & Error States (Priority: HIGH)

**Files**: All pages

**What to do**:
1. Add loading skeletons while data fetches
2. Add error alerts with retry buttons
3. Add empty states when no data
4. Add success toasts on CRUD operations
5. Handle 401/403 errors (redirect to login)

**Expected Result**: Smooth UX with clear feedback on all operations.

---

## 🧪 Testing Checklist

### Manual Testing

- [ ] **Signup Flow**
  ```
  1. Go to /signup
  2. Fill form with new email/password/org details
  3. Click "Create Account"
  4. Verify redirect to dashboard
  5. Verify tenant info shows correct organization
  ```

- [ ] **Login Flow**
  ```
  1. Go to /login
  2. Enter email/password from signup
  3. Click "Sign In"
  4. Verify redirect to dashboard
  5. Verify user info shows in header
  ```

- [ ] **Dashboard Page**
  ```
  1. Login and go to /dashboard
  2. Wait for metrics to load
  3. Verify metrics cards show numbers
  4. Verify charts render
  5. Verify recent activity table shows data
  ```

- [ ] **API Key Management**
  ```
  1. Go to /developer-settings
  2. Click "Generate" to create new key
  3. Verify full key shown with warning
  4. Click "Copy" and verify copied
  5. Click "Close" and verify key masked in list
  6. Click "Rotate" and verify new key generated
  7. Click "Revoke" and verify confirmation dialog
  8. Confirm and verify key removed
  ```

- [ ] **Notifications Page**
  ```
  1. Go to /notifications
  2. Fill notification form
  3. Click "Submit"
  4. Verify success message with notification ID
  5. Verify notification appears in list
  6. Wait and verify status updates
  ```

- [ ] **Cross-Tenant Isolation**
  ```
  1. Create user A with organization "Company A"
  2. Create user B with organization "Company B"
  3. Login as user A
  4. Verify can only see Company A data
  5. Logout and login as user B
  6. Verify can only see Company B data
  7. Verify user A's notifications don't appear
  ```

- [ ] **Error Handling**
  ```
  1. Try to access dashboard without login → Redirect to login
  2. Submit notification with missing fields → Show validation error
  3. Simulate API error (use DevTools) → Show error alert with retry
  4. Revoke API key → Verify it can't authenticate anymore
  ```

### Automated Testing

Create test files for:
- API service functions (apiKeys.ts, dashboard.ts, etc.)
- Component rendering with mock data
- Authentication flow with JWT tokens
- API error handling

---

## 📝 Commit Strategy

After each task completion:

```bash
# Task 1 - Dashboard Integration
git add frontend/src/services/dashboard.ts frontend/src/pages/DashboardPage.tsx
git commit -m "feat: connect DashboardPage to backend APIs"

# Task 2 - Notifications Page
git add frontend/src/services/notifications.ts frontend/src/pages/NotificationsPage.tsx
git commit -m "feat: connect NotificationsPage to notification endpoints"

# Task 3 - Templates Page
git add frontend/src/services/templates.ts frontend/src/pages/TemplatesPage.tsx
git commit -m "feat: connect TemplatesPage to template endpoints"

# Task 4 - Policies Page
git add frontend/src/services/policies.ts frontend/src/pages/PoliciesPage.tsx
git commit -m "feat: connect PoliciesPage to routing policy endpoints"

# Task 5 - Loading States
git add frontend/src/pages/
git commit -m "feat: add loading states and error handling to all pages"
```

---

## 🔍 Backend Verification Tasks

Before declaring Phase 13 complete:

### 1. Tenant Isolation Audit
- [ ] Review NotificationRepository.findByTenantId()
- [ ] Review TemplateRepository.findByTenantId()
- [ ] Review RoutingPolicyRepository.findByTenantId()
- [ ] Verify all @Query annotations include `AND t.id = :tenantId`

### 2. Cross-Tenant Testing
Create test cases:
```java
@Test
public void testUserCannotAccessAnotherTenantsNotifications() {
    // User A notifications with tenant A
    // User B tries to access with tenant B
    // Should return 403 or empty list
}

@Test
public void testApiKeyCannotAccessAnotherTenantsData() {
    // API Key for tenant A
    // Try to access tenant B data
    // Should return 403 or 401
}
```

### 3. Session Management Testing
- [ ] Test JWT token expiry (after 1 hour)
- [ ] Test refresh token extends session
- [ ] Test logout invalidates session
- [ ] Test API key last_used_at updates

---

## 📊 Success Criteria

Phase 13 Part 2 is complete when:

✅ All frontend pages connected to backend APIs
✅ Dashboard shows real metrics data
✅ Users can submit notifications
✅ Users can manage templates and policies
✅ Loading states appear while fetching
✅ Error messages appear on failures
✅ Cross-tenant isolation verified
✅ End-to-end signup → dashboard → API key flow works
✅ No console errors or warnings
✅ Builds pass: `mvn clean compile` and `npm run build`

---

## 🚀 Deployment Readiness

Before deploying to production:

- [ ] Run full test suite
- [ ] Verify no console warnings/errors
- [ ] Test on multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Test on mobile devices
- [ ] Load test with multiple concurrent users
- [ ] Security audit (OWASP top 10)
- [ ] Performance profiling (network, rendering)
- [ ] Database backup before migration
- [ ] Rollback plan in place

---

## 📞 Support & Troubleshooting

### Common Issues During Integration

**401 Unauthorized on API calls**
- Check: JWT token stored in localStorage
- Check: X-API-KEY header sent for API key auth
- Fix: Verify AuthService.setTokens() called on login

**CORS errors**
- Check: Backend CORS config allows frontend origin
- Check: Credentials mode is 'include' in fetch
- Fix: Verify SecurityConfig has corsConfigurationSource bean

**Data not showing**
- Check: Console shows no errors
- Check: Network tab shows 200 response
- Check: Response data matches expected format
- Fix: Verify endpoint returns correct data shape

**Tenant isolation not working**
- Check: TenantPrincipal has correct tenantId
- Check: Repository queries filter by tenant_id
- Check: API key belongs to correct tenant
- Fix: Audit all query methods

---

## 📅 Timeline Estimate

| Task | Estimate | Priority |
|------|----------|----------|
| DashboardPage | 2 hours | HIGH |
| NotificationsPage | 3 hours | HIGH |
| TemplatesPage | 2.5 hours | MEDIUM |
| PoliciesPage | 2.5 hours | MEDIUM |
| Loading/Error States | 2 hours | HIGH |
| Testing | 3 hours | HIGH |
| Backend Verification | 1 hour | MEDIUM |
| **Total** | **~16 hours** | - |

---

## 📌 Important Notes

1. **Keep test data clean**: Don't mix user A and B data in tests
2. **Document API contracts**: Update OpenAPI/Swagger if used
3. **Monitor performance**: Dashboard queries should be <200ms
4. **Plan for scale**: Consider pagination and caching
5. **Security first**: Validate all inputs, never trust client data

---

**Last Updated**: Phase 13 Part 1 Complete
**Next Review**: After Phase 13 Part 2 completion
**Target**: End-to-end authentication flow fully functional
