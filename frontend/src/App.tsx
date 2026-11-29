/**
 * Main Application Component
 * Router setup and authentication flow
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTenant } from './context/TenantContext';
import { TenantProvider } from './context/TenantContext';

// Pages
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { TestDeliveryPage } from './pages/TestDeliveryPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { DeliveryMonitoringPage } from './pages/DeliveryMonitoringPage';
import { DeveloperSettingsPage } from './pages/DeveloperSettingsPage';
import { ProfilePage } from './pages/ProfilePage';

// Components
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

const ProtectedLayout = ({ children }: ProtectedLayoutProps) => {
  const { tenant } = useTenant();

  return (
    <div className="flex h-screen bg-slate-50 md:pt-0 pt-16">
      <Sidebar onLogout={() => {}} tenantName={tenant?.organizationName} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav tenantInfo={tenant} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ 
  children,
  requiresActiveStatus = true
}: { 
  children: React.ReactNode;
  requiresActiveStatus?: boolean;
}) => {
  const { tenant, loading, isSuspended } = useTenant();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return <Navigate to="/login" replace />;
  }

  if (requiresActiveStatus && isSuspended) {
    return <AccessDeniedPage />;
  }

  return children;
};

const AppRoutes = () => {
  const { tenant, loading } = useTenant();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Login Route - Public */}
      <Route
        path="/login"
        element={
          tenant ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Signup Route - Public */}
      <Route
        path="/signup"
        element={
          tenant ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <SignupPage />
          )
        }
      />

      {/* Access Denied Route */}
      <Route
        path="/access-denied"
        element={
          <ProtectedRoute>
            <AccessDeniedPage />
          </ProtectedRoute>
        }
      />

      {/* Profile Route - Protected */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute requiresActiveStatus={false}>
            <ProtectedLayout>
              <ProfilePage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <DashboardPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/templates"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <TemplatesPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/policies"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <PoliciesPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/test-delivery"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <TestDeliveryPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <NotificationsPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/delivery-monitoring"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <DeliveryMonitoringPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/developer-settings"
        element={
          <ProtectedRoute requiresActiveStatus={true}>
            <ProtectedLayout>
              <DeveloperSettingsPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to={tenant ? '/dashboard' : '/login'} replace />}
      />

      {/* 404 Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App = () => {
  return (
    <Router>
      <TenantProvider>
        <AppRoutes />
      </TenantProvider>
    </Router>
  );
};
