/**
 * Signup Page
 * Registers new user and creates organization with tenant isolation
 */

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth';
import { useTenant } from '../context/TenantContext';
import { Mail, Lock, User, Building, AlertCircle } from 'lucide-react';

export const SignupPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    organizationName: '',
    organizationEmail: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { tenant, loading: tenantLoading, refreshTenant } = useTenant();

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!tenantLoading && tenant) {
      navigate('/dashboard', { replace: true });
    }
  }, [tenant, tenantLoading, navigate]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.organizationName.trim()) {
      newErrors.organizationName = 'Organization name is required';
    }

    if (!formData.organizationEmail.trim()) {
      newErrors.organizationEmail = 'Organization email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.organizationEmail)) {
      newErrors.organizationEmail = 'Please enter a valid email address';
    }

    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await authService.register({
        email: formData.email.trim(),
        password: formData.password,
        fullName: formData.fullName.trim(),
        organizationName: formData.organizationName.trim(),
        organizationEmail: formData.organizationEmail.trim()
      });

      await refreshTenant();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create account';
      if (errorMessage.includes('409')) {
        setErrors({ email: 'Email is already registered' });
      } else if (errorMessage.includes('400')) {
        setErrors({ form: 'Invalid request. Please check your input.' });
      } else {
        setErrors({ form: errorMessage || 'Failed to create account. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
              PR
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">PulseRelay</h1>
          <p className="text-slate-400">Create Your Account</p>
        </div>

        {/* Card */}
        <div className="card bg-slate-800 border border-slate-700">
          {/* Form Error */}
          {errors.form && (
            <div className="mb-4 p-4 rounded-lg bg-red-900/30 border border-red-700/50 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{errors.form}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="text-sm font-medium text-slate-300 block mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.fullName
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                  autoFocus
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 text-sm text-red-400">{errors.fullName}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="text-sm font-medium text-slate-300 block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-400">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="text-sm font-medium text-slate-300 block mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-10 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.password
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-300"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-400">{errors.password}</p>
              )}
              <p className="mt-1 text-xs text-slate-400">At least 8 characters</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-300 block mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-10 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.confirmPassword
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Organization Name */}
            <div>
              <label htmlFor="organizationName" className="text-sm font-medium text-slate-300 block mb-2">
                Organization Name
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  placeholder="Acme Corp"
                  value={formData.organizationName}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.organizationName
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                />
              </div>
              {errors.organizationName && (
                <p className="mt-1 text-sm text-red-400">{errors.organizationName}</p>
              )}
            </div>

            {/* Organization Email */}
            <div>
              <label htmlFor="organizationEmail" className="text-sm font-medium text-slate-300 block mb-2">
                Organization Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                <input
                  id="organizationEmail"
                  name="organizationEmail"
                  type="email"
                  placeholder="admin@acme.com"
                  value={formData.organizationEmail}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-2 rounded-lg bg-slate-700 border text-white placeholder-slate-500 focus:ring-1 outline-none transition ${
                    errors.organizationEmail
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                      : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'
                  }`}
                  disabled={loading}
                />
              </div>
              {errors.organizationEmail && (
                <p className="mt-1 text-sm text-red-400">{errors.organizationEmail}</p>
              )}
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start gap-3 pt-2">
              <input
                id="terms"
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (e.target.checked && errors.terms) {
                    setErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors.terms;
                      return newErrors;
                    });
                  }
                }}
                className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                disabled={loading}
              />
              <label htmlFor="terms" className="text-xs text-slate-300">
                I agree to the{' '}
                <a href="#" className="text-blue-400 hover:text-blue-300 font-medium">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-blue-400 hover:text-blue-300 font-medium">
                  Privacy Policy
                </a>
              </label>
            </div>
            {errors.terms && (
              <p className="text-sm text-red-400">{errors.terms}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-700 transition-all duration-200 mt-6"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            {/* Footer */}
            <div className="text-center pt-4 border-t border-slate-700">
              <p className="text-sm text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-slate-400">
          <p className="mb-3">🔒 Account Isolation</p>
          <p className="text-xs">Your organization and all data will be completely isolated from other organizations.</p>
        </div>
      </div>
    </div>
  );
};
