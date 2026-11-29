/**
 * Access Denied Page
 * Shown when tenant is suspended or access is blocked
 */

import { useNavigate } from 'react-router-dom';
import { useTenant } from '../context/TenantContext';

export const AccessDeniedPage = () => {
  const navigate = useNavigate();
  const { clearTenant } = useTenant();

  const handleSignOut = async () => {
    await clearTenant();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="card">
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h1 className="text-3xl font-bold text-slate-900">Access Denied</h1>
            <p className="mt-2 text-slate-500">Your account access has been suspended</p>
          </div>

          {/* Message */}
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
            <p className="text-sm text-red-800">
              Your tenant account has been suspended. Please contact your administrator to restore access.
            </p>
          </div>

          {/* Sign Out Button */}
          <button
            onClick={handleSignOut}
            className="btn-primary w-full"
          >
            Sign Out
          </button>

          {/* Support */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-500 text-center">
              If you believe this is a mistake,{' '}
              <span className="font-medium text-slate-700">
                contact your administrator
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
