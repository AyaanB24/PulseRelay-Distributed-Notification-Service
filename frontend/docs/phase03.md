# Phase 03 — Real-Time Notification Overview Dashboard

## Implementation Summary

Phase 03 builds a real-time dashboard for PulseRelay that displays notification metrics, analytics, and recent activity using data from the backend APIs. The dashboard uses actual notification data from the database and provides at-a-glance visibility into notification delivery status.

### What Was Implemented

✅ **Backend Dashboard APIs** (3 new endpoints):
- `GET /api/v1/dashboard/metrics` - Aggregated notification counts by status
- `GET /api/v1/dashboard/recent` - Recent notifications for activity feed
- `GET /api/v1/dashboard/status-distribution` - Status breakdown for visualization

✅ **Frontend Dashboard Page**:
- Summary cards (Total, Sent, Failed, Pending)
- Status distribution pie chart (Recharts)
- Notification summary bar chart
- Recent activity table with 10 most recent notifications
- Real-time data refresh every 30 seconds
- Loading skeletons during data fetch
- Error state with retry action
- Empty state for no notifications
- Suspension state check
- Responsive design (mobile, tablet, desktop)

✅ **Services & Configuration**:
- Dashboard service for API calls
- Updated API configuration with dashboard endpoints
- Proper error handling and user feedback

## Files Created

### Backend (Java/Spring)

1. **`DashboardController.java`**
   - `GET /v1/dashboard/metrics` - Returns aggregated metrics
   - `GET /v1/dashboard/recent` - Returns up to 100 recent notifications
   - `GET /v1/dashboard/status-distribution` - Returns status breakdown
   - Tenant-scoped queries (security)
   - Error handling with proper HTTP status codes

2. **`NotificationDashboardResponse.java`** (DTO)
   - totalNotifications: Long
   - successfulNotifications: Long
   - failedNotifications: Long
   - pendingNotifications: Long

### Frontend (React/TypeScript)

1. **`DashboardPage.tsx`**
   - Summary cards with real-time metrics
   - Pie chart for status distribution
   - Bar chart for notification summary
   - Recent activity table
   - Loading skeleton states
   - Error state with retry
   - Empty state messaging
   - Auto-refresh every 30 seconds
   - Suspension state handling

2. **`services/dashboard.ts`**
   - `getMetrics()` - Fetch aggregated counts
   - `getRecentNotifications(limit)` - Fetch recent notifications
   - `getStatusDistribution()` - Fetch status breakdown
   - Type definitions for response data

3. **`config/api.ts`** (Updated)
   - Added `dashboard` endpoints object
   - Maintains backward compatibility

## Data Model

### Notification Status Values

- **PENDING**: Notification received, queued for processing
- **PROCESSING**: Being sent to delivery provider(s)
- **SENT**: Successfully delivered to at least one channel
- **FAILED**: Failed to deliver through all channels
- **EXPIRED**: Notification TTL exceeded

### Dashboard Metrics Calculation

Metrics are calculated directly from the Notification table:
- **totalNotifications** = COUNT(*) WHERE tenant_id = ?
- **successfulNotifications** = COUNT(*) WHERE tenant_id = ? AND status = 'SENT'
- **failedNotifications** = COUNT(*) WHERE tenant_id = ? AND status = 'FAILED'
- **pendingNotifications** = COUNT(*) WHERE tenant_id = ? AND status = 'PENDING'

All queries filtered by authenticated tenant (from API key).

## API Endpoints

### Get Dashboard Metrics

**Endpoint:** `GET /api/v1/dashboard/metrics`

**Headers:**
```
X-API-KEY: <tenant-api-key>
Content-Type: application/json
```

**Response (200 OK):**
```json
{
  "totalNotifications": 1250,
  "successfulNotifications": 1180,
  "failedNotifications": 45,
  "pendingNotifications": 25
}
```

**Error Response (401 Unauthorized):**
- Missing or invalid X-API-KEY header
- Associated tenant is SUSPENDED

**Error Response (403 Forbidden):**
- Tenant account suspended

---

### Get Recent Notifications

**Endpoint:** `GET /api/v1/dashboard/recent?limit=10`

**Headers:**
```
X-API-KEY: <tenant-api-key>
Content-Type: application/json
```

**Query Parameters:**
- `limit` (optional): Number of recent notifications (default: 10, max: 100)

**Response (200 OK):**
```json
{
  "notifications": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "eventType": "order_confirmation",
      "status": "SENT",
      "requestedChannels": "EMAIL,SMS",
      "createdAt": "2026-11-15T12:34:56"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "eventType": "payment_success",
      "status": "PENDING",
      "requestedChannels": "EMAIL",
      "createdAt": "2026-11-15T12:33:45"
    }
  ]
}
```

---

### Get Status Distribution

**Endpoint:** `GET /api/v1/dashboard/status-distribution`

**Headers:**
```
X-API-KEY: <tenant-api-key>
Content-Type: application/json
```

**Response (200 OK):**
```json
{
  "distribution": [
    {"status": "SENT", "count": 1180},
    {"status": "FAILED", "count": 45},
    {"status": "PENDING", "count": 25}
  ]
}
```

---

## UI Components

### Summary Cards

Four metric cards displayed at the top:
- **Total Notifications**: All notifications ever submitted
- **Sent**: Successfully delivered notifications
- **Failed**: Notifications that failed delivery
- **Pending**: Notifications awaiting delivery

Color coding:
- Sent: Green (#10b981)
- Failed: Red (#ef4444)
- Pending: Amber (#f59e0b)

### Charts

**Status Distribution Pie Chart:**
- Shows proportion of notifications by status
- Uses Recharts Pie component
- Color-coded by status
- Interactive tooltip on hover
- Legend below chart

**Notification Summary Bar Chart:**
- Horizontal bar chart showing counts
- Three bars: Sent, Failed, Pending
- Uses Recharts BarChart component
- Blue (#3b82f6) bars

### Recent Activity Table

Displays up to 10 most recent notifications:
- Event Type: Short name of the event
- Status: Badge with color coding
- Channels: Requested delivery channels (EMAIL, SMS, PUSH, etc.)
- Created: Formatted date of submission

### States

**Loading State:**
- Skeleton loaders for all sections
- Pulse animation
- Takes ~1-2 seconds to fetch all data

**Error State:**
- Red alert box with error message
- Retry button to re-fetch data
- Non-blocking (shows last loaded data if available)

**Empty State:**
- Centered message when no notifications exist
- Icon + heading + description
- Not an error, just informational

**Suspension State:**
- Red alert banner
- Prevents data display
- Message to contact support

## Performance Considerations

### Data Fetching

- **Parallel requests**: All 3 API calls made concurrently with `Promise.all()`
- **Bounded queries**: Recent notifications limited to max 100
- **Pagination ready**: Structure supports adding pagination in future
- **Status-indexed**: Database indexed on `status` column for fast aggregates

### Frontend Optimization

- **Auto-refresh**: 30-second interval (configurable)
- **Error recovery**: Retry button without full page reload
- **Memoization ready**: Component state properly structured for future optimization
- **Chart rendering**: Recharts handles virtualization automatically

### What's NOT Included

❌ Kafka cluster health  
❌ Provider uptime/status  
❌ Real-time processing rates  
❌ Recipient delivery confirmations  
❌ Delivery success percentages (without data)  
❌ User-level RBAC or permission dashboard  

These require infrastructure/data not currently available in Phase 02-03.

## Testing

### Manual Testing

1. **Login to dashboard**
   ```
   Navigate to http://localhost:5173
   Enter a valid tenant API key
   Should redirect to /dashboard
   ```

2. **Verify metrics load**
   ```
   Dashboard should load within 2 seconds
   Summary cards should show real data or 0
   Charts should render if data exists
   Recent activity table should populate
   ```

3. **Test refresh**
   ```
   Wait 30 seconds
   Data should refresh automatically
   No page reload needed
   ```

4. **Test error handling**
   ```
   Temporarily stop backend server
   Error message should appear
   Retry button should be clickable
   Restarting backend allows retry to succeed
   ```

5. **Test empty state**
   ```
   Create new tenant with no notifications
   Login and view dashboard
   Should show empty state message
   ```

6. **Test suspension**
   ```
   Suspend tenant via admin API
   Try to access dashboard
   Should show suspension banner
   Data should not display
   ```

## Architecture

### Data Flow

```
Frontend Dashboard Page
    ↓
   useEffect hook triggers on mount
    ↓
   Dashboard Service (3 parallel API calls)
    ├── GET /api/v1/dashboard/metrics
    ├── GET /api/v1/dashboard/recent
    └── GET /api/v1/dashboard/status-distribution
    ↓
   Backend Dashboard Controller (tenant-scoped)
    ├── Extract tenant from SecurityContext
    ├── Query NotificationRepository for metrics
    └── Return aggregated data
    ↓
   Frontend State Update
    ├── setMetrics()
    ├── setRecentNotifications()
    └── setStatusDistribution()
    ↓
   Component Re-render
    ├── Summary Cards
    ├── Charts
    └── Recent Activity Table
```

### Security

- All endpoints require X-API-KEY header authentication
- All queries filtered by tenant ID from API key
- Suspended tenants blocked from accessing dashboard data
- No cross-tenant data exposure possible

## Git Commit Message

```
feat: add real-time notification overview dashboard

Backend:
- Create DashboardController with 3 new endpoints for metrics, recent notifications, and status distribution
- Add NotificationDashboardResponse DTO for metrics
- Extend NotificationRepository with query methods for dashboard metrics
- Implement tenant-scoped data retrieval with security

Frontend:
- Create DashboardPage with real-time notification metrics
- Add summary cards for total, sent, failed, and pending notifications
- Implement status distribution pie chart using Recharts
- Add notification summary bar chart
- Create recent activity table with 10 latest notifications
- Implement loading skeletons for better UX
- Add error state with retry action
- Add empty state messaging
- Implement auto-refresh every 30 seconds
- Add dashboard service with API integration
- Update API configuration with dashboard endpoints

Features:
- Real-time data from backend APIs
- Responsive design for all devices
- Proper error handling and user feedback
- Tenant-scoped data isolation
- No unbounded data loads
- Status distribution visualization
```

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Android)

## Dependencies

- **recharts**: 2.10+ (for charts)
- **react**: 18.2+ (already included)
- **tailwindcss**: For styling (already included)

## Next Phase (Phase 04)

Phase 04 will implement:
- Notification template management UI
- Event type configuration
- Channel selection and routing
- Delivery provider setup
- Template testing and preview
- Routing policy configuration

This dashboard provides the foundation for monitoring and managing notifications.
