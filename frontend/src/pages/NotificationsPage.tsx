/**
 * Notifications Management Page
 * Lists all notifications with filtering, pagination, and search
 */

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { notificationsService, Notification, NotificationStatus, ListNotificationsResponse, NotificationDetails } from '../services/notifications';

const STATUS_COLORS: Record<NotificationStatus, string> = {
  PENDING: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SENT: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800'
};

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: 'text-red-600 font-bold',
  HIGH: 'text-orange-600 font-semibold',
  NORMAL: 'text-blue-600',
  LOW: 'text-gray-600'
};

export const NotificationsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ListNotificationsResponse | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | ''>('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationsService.listNotifications({
        page,
        size: pageSize,
        status: statusFilter as NotificationStatus | undefined,
        eventType: eventTypeFilter || undefined
      });
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, statusFilter, eventTypeFilter]);

  useEffect(() => {
    setPage(0); // Reset to first page when filters change
  }, [statusFilter, eventTypeFilter, pageSize]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleRowClick = (notification: Notification) => {
    setSelectedNotification(notification);
    setShowDetails(true);
  };

  const handlePreviousPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (data && (page + 1) * pageSize < data.total) {
      setPage(page + 1);
    }
  };

  const hasNextPage = data && (page + 1) * pageSize < data.total;
  const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
        <p className="text-slate-600 mt-2">Manage and view all notifications</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as NotificationStatus | '')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="SENT">Sent</option>
              <option value="FAILED">Failed</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          {/* Event Type Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Event Type
            </label>
            <input
              type="text"
              placeholder="Search event type..."
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>

          {/* Page Size */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Per Page
            </label>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
            <p className="text-slate-600">Loading notifications...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-medium text-red-900">Error Loading Notifications</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <button
              onClick={loadNotifications}
              className="mt-2 text-sm font-medium text-red-700 hover:text-red-900"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && data && data.notifications.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <div className="text-5xl mb-3">📭</div>
          <h3 className="font-medium text-slate-900 mb-1">No Notifications</h3>
          <p className="text-slate-600">
            {statusFilter || eventTypeFilter
              ? 'No notifications match your filters'
              : 'No notifications found'}
          </p>
        </div>
      )}

      {/* Notifications Table */}
      {!loading && data && data.notifications.length > 0 && (
        <>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Notification ID
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Event Type
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Channels
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.notifications.map((notification) => (
                    <tr
                      key={notification.id}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => handleRowClick(notification)}
                    >
                      <td className="px-6 py-4 text-sm text-slate-600 font-mono">
                        {notification.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">
                        {notification.eventType}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            STATUS_COLORS[notification.status]
                          }`}
                        >
                          {notification.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={PRIORITY_COLORS[notification.priority]}>
                          {notification.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {notification.requestedChannels}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(notification.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex items-center justify-between bg-white rounded-lg border border-slate-200 p-4">
            <div className="text-sm text-slate-600">
              Showing {data.notifications.length > 0 ? page * pageSize + 1 : 0} to{' '}
              {Math.min((page + 1) * pageSize, data.total)} of {data.total} notifications
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePreviousPage}
                disabled={page === 0}
                className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="px-4 py-2 text-sm font-medium text-slate-900">
                Page {page + 1} of {totalPages}
              </div>

              <button
                onClick={handleNextPage}
                disabled={!hasNextPage}
                className="p-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Details Modal */}
      {showDetails && selectedNotification && (
        <NotificationDetailsModal
          notification={selectedNotification}
          onClose={() => setShowDetails(false)}
        />
      )}
    </div>
  );
};

interface NotificationDetailsModalProps {
  notification: Notification;
  onClose: () => void;
}

const NotificationDetailsModal = ({ notification, onClose }: NotificationDetailsModalProps) => {
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<NotificationDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const data = await notificationsService.getNotificationDetails(notification.id);
        setDetails(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load details');
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [notification.id]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-900">Notification Details</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 text-2xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading && (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-900" />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {details && (
            <div className="space-y-4">
              {/* ID */}
              <div>
                <label className="text-sm font-medium text-slate-700">ID</label>
                <p className="text-slate-900 font-mono break-all">{details.id}</p>
              </div>

              {/* Event Type */}
              <div>
                <label className="text-sm font-medium text-slate-700">Event Type</label>
                <p className="text-slate-900">{details.eventType}</p>
              </div>

              {/* Status & Priority */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Status</label>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[details.status as NotificationStatus]}`}>
                    {details.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Priority</label>
                  <p className={`text-slate-900 ${PRIORITY_COLORS[details.priority as string]}`}>
                    {details.priority}
                  </p>
                </div>
              </div>

              {/* Channels */}
              <div>
                <label className="text-sm font-medium text-slate-700">Requested Channels</label>
                <p className="text-slate-900">{details.requestedChannels}</p>
              </div>

              {/* Recipients */}
              {(details.recipientEmail || details.recipientPhone || details.recipientUserId) && (
                <div>
                  <label className="text-sm font-medium text-slate-700">Recipients</label>
                  <div className="space-y-1">
                    {details.recipientEmail && <p className="text-slate-900">Email: {details.recipientEmail}</p>}
                    {details.recipientPhone && <p className="text-slate-900">Phone: {details.recipientPhone}</p>}
                    {details.recipientUserId && <p className="text-slate-900">User ID: {details.recipientUserId}</p>}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Created</label>
                  <p className="text-slate-900 text-sm">
                    {new Date(details.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Updated</label>
                  <p className="text-slate-900 text-sm">
                    {new Date(details.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Payload */}
              {details.payload && Object.keys(details.payload).length > 0 && (
                <div>
                  <label className="text-sm font-medium text-slate-700">Payload</label>
                  <pre className="bg-slate-50 rounded p-3 text-xs overflow-x-auto border border-slate-200">
                    {JSON.stringify(details.payload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 p-4 bg-slate-50">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
