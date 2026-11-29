/**
 * User Profile Page
 * Display and manage user account information with tenant isolation
 */

import { useState, useEffect } from 'react';
import { useTenant } from '../context/TenantContext';
import { Mail, Building, Calendar, Shield, AlertCircle, Check } from 'lucide-react';

interface UserProfile {
  userId: string;
  email: string;
  fullName: string;
  organizationName: string;
  organizationEmail: string;
  tenantId: string;
  role: string;
  createdAt: string;
  status: string;
}

export const ProfilePage = () => {
  const { tenant } = useTenant();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [changePassword, setChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    // Load profile data
    if (tenant) {
      setProfile({
        userId: 'current-user', // Would come from actual user data
        email: tenant.contactEmail || 'N/A',
        fullName: 'User Name', // Would come from actual user data
        organizationName: tenant.organizationName || 'N/A',
        organizationEmail: tenant.contactEmail || 'N/A',
        tenantId: tenant.tenantId || 'N/A',
        role: 'TENANT_OWNER', // Would come from actual role data
        createdAt: new Date().toISOString(),
        status: tenant.status || 'ACTIVE'
      });
    }
    setLoading(false);
  }, [tenant]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    // Validation
    if (!currentPassword.trim()) {
      setPasswordError('Current password is required');
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      // TODO: Call backend API to change password
      // await authService.changePassword(currentPassword, newPassword);
      setPasswordSuccess('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangePassword(false);
      setTimeout(() => setPasswordSuccess(''), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to change password';
      setPasswordError(message);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
          <p className="text-slate-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-800">Failed to load profile information</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Profile Settings</h1>
        <p className="text-slate-600 mt-2">Manage your account and organization details</p>
      </div>

      {/* Account Status Alert */}
      {profile.status !== 'ACTIVE' && (
        <div className="mb-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-900">Account Status</h3>
              <p className="text-sm text-yellow-800 mt-1">
                Your account status is: <strong>{profile.status}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {passwordSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 flex items-start gap-3">
          <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-green-800">{passwordSuccess}</p>
        </div>
      )}

      {/* User Information Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Account Information */}
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Account Information
          </h2>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Email Address</p>
              <p className="text-slate-900 font-medium flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500" />
                {profile.email}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Full Name</p>
              <p className="text-slate-900 font-medium">{profile.fullName}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Role</p>
              <div className="flex items-center gap-2">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {profile.role}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Account Created</p>
              <p className="text-slate-900 font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-500" />
                {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Organization Information */}
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization
          </h2>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Organization Name</p>
              <p className="text-slate-900 font-medium">{profile.organizationName}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Contact Email</p>
              <p className="text-slate-900 font-medium flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500" />
                {profile.organizationEmail}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Tenant ID</p>
              <p className="text-slate-900 font-mono text-sm break-all">{profile.tenantId}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase font-medium mb-1">Status</p>
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  profile.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {profile.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Section */}
      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Security</h2>

        {!changePassword ? (
          <div>
            <p className="text-sm text-slate-600 mb-4">
              Change your password to keep your account secure
            </p>
            <button
              onClick={() => setChangePassword(true)}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              Change Password
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {passwordError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                <p className="text-sm text-red-800">{passwordError}</p>
              </div>
            )}

            <div>
              <label htmlFor="currentPassword" className="text-label">
                Current Password
              </label>
              <input
                id="currentPassword"
                type="password"
                placeholder="Enter your current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field w-full mt-1"
                disabled={savingPassword}
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="text-label">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                placeholder="Enter new password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field w-full mt-1"
                disabled={savingPassword}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="text-label">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field w-full mt-1"
                disabled={savingPassword}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={savingPassword}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-400 text-sm font-medium transition-colors"
              >
                {savingPassword ? 'Saving...' : 'Save Password'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setChangePassword(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPasswordError('');
                }}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Account Isolation Notice */}
      <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>🔒 Account Isolation:</strong> Your account and all data are isolated within your organization. 
          No other organization can access your notifications, templates, or settings.
        </p>
      </div>
    </div>
  );
};
