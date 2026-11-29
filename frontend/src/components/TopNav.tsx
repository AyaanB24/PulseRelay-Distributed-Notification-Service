/**
 * Top Navigation Bar Component
 * Features user profile dropdown menu and tenant information
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTenant } from '../context/TenantContext';
import { TenantInfo } from '../types/api';
import { LogOut, User, ChevronDown } from 'lucide-react';

interface TopNavProps {
  tenantInfo: TenantInfo | null;
}

export const TopNav = ({ tenantInfo }: TopNavProps) => {
  const navigate = useNavigate();
  const { clearTenant } = useTenant();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await clearTenant();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="container-tight flex items-center justify-between py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {tenantInfo?.organizationName || 'PulseRelay'}
          </h2>
          <p className="text-sm text-slate-500">{tenantInfo?.contactEmail}</p>
        </div>

        <div className="flex items-center gap-6">
          {/* Status Badge */}
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              tenantInfo?.status === 'ACTIVE'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {tenantInfo?.status || 'UNKNOWN'}
          </span>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              title="User profile menu"
            >
              <div className="h-8 w-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-semibold text-sm">
                U
              </div>
              <ChevronDown size={16} className="text-slate-600" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-lg py-1 z-40">
                <div className="px-4 py-2 border-b border-slate-200">
                  <p className="text-sm font-medium text-slate-900">Account</p>
                  <p className="text-xs text-slate-500 truncate">{tenantInfo?.contactEmail}</p>
                </div>

                <Link
                  to="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-slate-700 text-sm transition-colors"
                >
                  <User size={16} />
                  Profile Settings
                </Link>

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 text-red-700 text-sm transition-colors border-t border-slate-200"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overlay to close dropdown */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setDropdownOpen(false)}
        />
      )}
    </header>
  );
};
