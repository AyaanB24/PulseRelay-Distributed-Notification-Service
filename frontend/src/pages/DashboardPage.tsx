/**
 * Dashboard Page
 * Real-time notification overview with metrics and analytics
 */

import { useState, useEffect } from 'react';
import { useTenant } from '../context/TenantContext';
import { dashboardService, DashboardMetrics, RecentNotification, StatusDistributionItem } from '../services/dashboard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export const DashboardPage = () => {
  const { isSuspended } = useTenant();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentNotifications, setRecentNotifications] = useState<RecentNotification[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<StatusDistributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [metricsData, recentData, statusData] = await Promise.all([
          dashboardService.getMetrics(),
          dashboardService.getRecentNotifications(10),
          dashboardService.getStatusDistribution()
        ]);

        setMetrics(metricsData);
        setRecentNotifications(recentData.notifications);
        setStatusDistribution(statusData.distribution);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (!isSuspended) {
      loadDashboardData();
      const interval = setInterval(loadDashboardData, 30000);
      return () => clearInterval(interval);
    }
  }, [isSuspended]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
  };

  const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6'];

  return (
    <div className="p-4 md:p-8 overflow-auto h-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Real-time notification overview</p>
      </div>

      {/* Suspended State */}
      {isSuspended && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
          <p className="text-red-800 font-medium text-sm">Your account has been suspended. Please contact support.</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex justify-between items-center">
          <p className="text-red-800 text-sm">{error}</p>
          <button
            onClick={handleRetry}
            className="px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg p-4 h-20 animate-pulse border border-slate-200">
                <div className="h-3 bg-slate-200 rounded w-20 mb-2"></div>
                <div className="h-5 bg-slate-200 rounded w-12"></div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 h-56 animate-pulse border border-slate-200">
              <div className="h-3 bg-slate-200 rounded w-24 mb-3"></div>
            </div>
            <div className="bg-white rounded-lg p-4 h-56 animate-pulse border border-slate-200">
              <div className="h-3 bg-slate-200 rounded w-24 mb-3"></div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading && !isSuspended && metrics && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <p className="text-slate-600 text-xs font-medium">Total Notifications</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{metrics.totalNotifications}</p>
              <p className="text-xs text-slate-500 mt-1">All-time total</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <p className="text-slate-600 text-xs font-medium">Sent</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{metrics.successfulNotifications}</p>
              <p className="text-xs text-slate-500 mt-1">Successfully delivered</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <p className="text-slate-600 text-xs font-medium">Failed</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{metrics.failedNotifications}</p>
              <p className="text-xs text-slate-500 mt-1">Failed deliveries</p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <p className="text-slate-600 text-xs font-medium">Pending</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{metrics.pendingNotifications}</p>
              <p className="text-xs text-slate-500 mt-1">Awaiting delivery</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {statusDistribution.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Status Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ status, count }) => `${status}: ${count}`}
                      outerRadius={60}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {statusDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Notification Summary</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={[
                    { name: 'Sent', value: metrics.successfulNotifications },
                    { name: 'Failed', value: metrics.failedNotifications },
                    { name: 'Pending', value: metrics.pendingNotifications }
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          {recentNotifications.length > 0 && (
            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Recent Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-2 px-3 font-medium text-slate-700">Event Type</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-700">Status</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-700">Channels</th>
                      <th className="text-left py-2 px-3 font-medium text-slate-700">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentNotifications.map((notif) => (
                      <tr key={notif.id} className="border-b border-slate-200 hover:bg-slate-50">
                        <td className="py-2 px-3 text-slate-700">{notif.eventType}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                              notif.status === 'SENT'
                                ? 'bg-green-100 text-green-700'
                                : notif.status === 'FAILED'
                                ? 'bg-red-100 text-red-700'
                                : notif.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {notif.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-600">{notif.requestedChannels}</td>
                        <td className="py-2 px-3 text-slate-500">{new Date(notif.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Empty State */}
          {recentNotifications.length === 0 && metrics.totalNotifications === 0 && (
            <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-slate-200">
              <div className="text-slate-400 mb-2">
                <svg className="w-10 h-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 className="text-base font-medium text-slate-900 mb-1">No notifications yet</h3>
              <p className="text-xs text-slate-500">Start sending notifications to see them appear here</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
