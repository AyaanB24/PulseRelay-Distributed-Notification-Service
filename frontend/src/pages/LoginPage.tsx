/**
 * Login Page
 * Authenticates user with email/password or API key
 * Maintains account isolation through tenant authentication
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/auth';
import { useTenant } from '../context/TenantContext';
import { Key, AlertCircle } from 'lucide-react';

export const LoginPage = () => {
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { tenant, loading: tenantLoading, refreshTenant } = useTenant();
  const [searchParams] = useSearchParams();

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!tenantLoading && tenant) {
      navigate('/dashboard', { replace: true });
    }
  }, [tenant, tenantLoading, navigate]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!apiKey.trim()) {
      setError('API key is required');
      setLoading(false);
      return;
    }

    try {
      await authService.loginWithApiKey(apiKey);
      await refreshTenant();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to authenticate';
      if (errorMessage.includes('401')) {
        setError('Invalid API key. Please check and try again.');
      } else if (errorMessage.includes('400')) {
        setError('Invalid API key format.');
      } else if (errorMessage.includes('500')) {
        setError('Server error. Please try again later.');
      } else {
        setError(errorMessage || 'Failed to authenticate. Please check your API key.');
      }
    } finally {
      setLoading(false);
    }
  };

  const showSessionExpiredMessage = searchParams.get('reason') === 'expired';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
              PR
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">PulseRelay</h1>
          <p className="text-slate-400">Distributed Notification Service</p>
        </div>

        {/* Card */}
        <div className="card bg-slate-800 border border-slate-700">
          {/* Session Expired Message */}
          {showSessionExpiredMessage && (
            <div className="mb-4 p-4 rounded-lg bg-yellow-900/30 border border-yellow-700/50 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-200">
                  Your session has expired. Please sign in again.
                </p>
              </div>
            </div>
          )}

          {/* Login Method Tabs */}
          <div className="mb-6 flex gap-2 border-b border-slate-700">
            <div className="flex-1">
              <h3 className="px-4 py-3 font-medium text-sm text-blue-400">
                <Key className="inline mr-2 h-4 w-4" />
                API Key Authentication
              </h3>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 rounded-lg bg-red-900/30 border border-red-700/50 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          {/* API Key Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label htmlFor="apiKey" className="text-sm font-medium text-slate-300 block mb-2">
                API Key
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="apiKey"
                  type="password"
                  placeholder="pr_live_..."
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-3 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                  disabled={loading}
                  autoFocus
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                💡 Use your tenant's API key for authentication. API keys are generated in the Developer Settings.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-700 transition-all duration-200 mt-6"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-slate-400">
          <p className="mb-3">🔒 Account Isolation</p>
          <p className="text-xs">Your account and data are completely isolated within your organization.</p>
        </div>
      </div>
    </div>
  );
};
