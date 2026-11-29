/**
 * Delivery Monitoring and Retry History Page
 * Displays delivery attempts with status tracking, error details, and retry information
 */

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { deliveryAttemptsService, DeliveryAttempt, DeliveryStatus, STATUS_INFO, CHANNEL_INFO } from '../services/deliveryAttempts';

export const DeliveryMonitoringPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<DeliveryAttempt[]>([]);
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const [providerFilter, setProviderFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | ''>('');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [selectedAttempt, setSelectedAttempt] = useState<DeliveryAttempt | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const loadDeliveryAttempts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Note: filters parameter removed as Phase 09/10 endpoints not yet implemented
      const response = await deliveryAttemptsService.listDeliveryAttempts();
      
      // For now, since backend endpoints don't exist yet, show empty state
      if (response.length === 0) {
        setError('Delivery monitoring endpoints not yet implemented in Phase 07. Available in Phase 09/10.');
      }
      
      setAttempts(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load delivery attempts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(0); // Reset to first page when filters change
  }, [providerFilter, channelFilter, statusFilter, startDateFilter, endDateFilter]);

  useEffect(() => {
    void loadDeliveryAttempts();
  }, [loadDeliveryAttempts, page, pageSize, providerFilter, channelFilter, statusFilter, startDateFilter, endDateFilter]);

  const handleRowClick = (attempt: DeliveryAttempt) => {
    setSelectedAttempt(attempt);
    setShowDetails(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const paginatedAttempts = attempts.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(attempts.length / pageSize);

  const handlePreviousPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages - 1) {
      setPage(page + 1);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Delivery Monitoring</h1>
        <p className="text-slate-600 mt-2">Track delivery attempts, monitor retries, and troubleshoot failures</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Provider Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Provider
            </label>
            <input
              type="text"
              placeholder="Search provider..."
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
            />
          </div>

          {/* Channel Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Channel
            </label>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
            >
              <option value="">All Channels</option>
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS</option>
              <option value="PUSH">Push</option>
              <option value="IN_APP">In-App</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as DeliveryStatus | '')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
            >
              <option value="">All Statuses</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="DELIVERED">Delivered</option>
              <option value="FAILED">Failed</option>
              <option value="PERMANENT_FAILURE">Permanent Failure</option>
              <option value="RETRY_SCHEDULED">Retry Scheduled</option>
            </select>
          </div>

          {/* Start Date Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              From Date
            </label>
            <input
              type="date"
              value={startDateFilter}
              onChange={(e) => setStartDateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
            />
          </div>

          {/* End Date Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              To Date
            </label>
            <input
              type="date"
              value={endDateFilter}
              onChange={(e) => setEndDateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
            <p className="text-slate-600">Loading delivery attempts...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">Coming Soon</h3>
              <p className="text-sm text-amber-800 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && attempts.length === 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No Delivery Attempts</h3>
          <p className="text-slate-600">No delivery attempts match the selected filters. Try adjusting your filters.</p>
        </div>
      )}

      {/* Delivery Attempts Table */}
      {!loading && !error && attempts.length > 0 && (
        <>
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden mb-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Channel</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Provider</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Recipient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedAttempts.map((attempt) => {
                    const statusInfo = STATUS_INFO[attempt.status];
                    const channelInfo = CHANNEL_INFO[attempt.channel] || { label: attempt.channel, icon: '📮' };
                    
                    return (
                      <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-slate-600 font-mono">{attempt.id.substring(0, 8)}...</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="text-lg">{channelInfo.icon}</span>
                          <span className="ml-2 text-slate-900">{channelInfo.label}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-900">{attempt.provider}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{attempt.recipient || '-'}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                            {statusInfo.icon} {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600" title={formatDate(attempt.attemptedAt)}>
                          {formatTimeAgo(attempt.attemptedAt)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => handleRowClick(attempt)}
                            className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
                          >
                            View Details →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg border border-slate-200 p-4">
              <div className="text-sm text-slate-600">
                Page {page + 1} of {totalPages} ({attempts.length} total)
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handlePreviousPage}
                  disabled={page === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={page >= totalPages - 1}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delivery Attempt Details Modal */}
      {showDetails && selectedAttempt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Delivery Attempt Details</h2>
                <p className="text-xs text-slate-500 mt-1 font-mono">{selectedAttempt.id}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-slate-500 hover:text-slate-700 text-xl"
              >
                ×
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Status Overview */}
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Status Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Current Status</span>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${STATUS_INFO[selectedAttempt.status].color}`}>
                      {STATUS_INFO[selectedAttempt.status].icon} {STATUS_INFO[selectedAttempt.status].label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Description</span>
                    <span className="text-sm text-slate-900">{STATUS_INFO[selectedAttempt.status].description}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Delivery Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Channel</span>
                    <span className="text-slate-900">{CHANNEL_INFO[selectedAttempt.channel]?.label || selectedAttempt.channel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Provider</span>
                    <span className="text-slate-900">{selectedAttempt.provider}</span>
                  </div>
                  {selectedAttempt.recipient && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Recipient</span>
                      <span className="text-slate-900 font-mono">{selectedAttempt.recipient}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-600">Attempted At</span>
                    <span className="text-slate-900">{formatDate(selectedAttempt.attemptedAt)}</span>
                  </div>
                </div>
              </div>

              {/* Retry Information */}
              {(selectedAttempt.status === 'FAILED' || selectedAttempt.status === 'RETRY_SCHEDULED') && (
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">Retry Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Retryable</span>
                      <span className={selectedAttempt.isRetryable ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                        {selectedAttempt.isRetryable ? 'Yes' : 'No'}
                      </span>
                    </div>
                    {selectedAttempt.nextAttemptAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Next Retry At</span>
                        <span className="text-slate-900">{formatDate(selectedAttempt.nextAttemptAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Error Details */}
              {(selectedAttempt.status === 'FAILED' || selectedAttempt.status === 'PERMANENT_FAILURE') && (
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <h3 className="text-sm font-semibold text-red-900 mb-3">Failure Details</h3>
                  <div className="space-y-3">
                    {selectedAttempt.errorCode && (
                      <div>
                        <span className="text-sm text-red-700 font-medium">Error Code</span>
                        <p className="text-sm text-red-900 font-mono mt-1">{selectedAttempt.errorCode}</p>
                      </div>
                    )}
                    {selectedAttempt.errorMessage && (
                      <div>
                        <span className="text-sm text-red-700 font-medium">Error Message</span>
                        <p className="text-sm text-red-900 mt-1 break-words">{selectedAttempt.errorMessage}</p>
                      </div>
                    )}
                    {selectedAttempt.status === 'PERMANENT_FAILURE' && (
                      <div className="pt-2 border-t border-red-200">
                        <p className="text-xs text-red-700">This failure is non-retryable. The notification will not be automatically retried.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Provider Information */}
              {selectedAttempt.providerMessageId && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h3 className="text-sm font-semibold text-blue-900 mb-3">Provider Information</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-blue-700 font-medium">Message ID</span>
                      <p className="text-blue-900 font-mono mt-1 break-all">{selectedAttempt.providerMessageId}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Notification Link */}
              {selectedAttempt.notificationId && (
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">Related Notification</h3>
                  <p className="text-sm text-slate-600 font-mono">{selectedAttempt.notificationId}</p>
                </div>
              )}

              {/* Info Notice */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-xs text-blue-700">
                  <strong>Note:</strong> This delivery monitoring interface is designed to work with Phase 09/10 endpoints that provide detailed delivery attempt tracking. Currently showing placeholder UI for development.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end gap-2">
              <button
                onClick={() => setShowDetails(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-900 hover:bg-slate-200 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
