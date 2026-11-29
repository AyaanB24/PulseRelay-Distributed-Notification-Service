/**
 * Tenant Context Provider
 * Provides global tenant state and operations
 * Handles both JWT and API key authentication
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { TenantInfo, AuthUser } from '../types/api';
import { authService } from '../services/auth';

interface TenantContextType {
  tenant: TenantInfo | null;
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  refreshTenant: () => Promise<void>;
  clearTenant: () => void;
  isSuspended: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

interface TenantProviderProps {
  children: ReactNode;
}

export const TenantProvider = ({ children }: TenantProviderProps) => {
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSuspended = tenant?.status === 'SUSPENDED';

  /**
   * Initialize tenant on app load
   */
  useEffect(() => {
    const initTenant = async () => {
      try {
        if (authService.hasValidAuth()) {
          const tenantInfo = await authService.getTenantInfo();
          if (tenantInfo) {
            setTenant(tenantInfo);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load tenant info');
        await authService.logout();
        setTenant(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initTenant();
  }, []);

  /**
   * Refresh tenant information
   */
  const refreshTenant = useCallback(async () => {
    try {
      setError(null);
      const tenantInfo = await authService.getTenantInfo();
      if (tenantInfo) {
        setTenant(tenantInfo);
      } else {
        await authService.logout();
        setTenant(null);
        setUser(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh tenant info');
      await authService.logout();
      setTenant(null);
      setUser(null);
    }
  }, []);

  /**
   * Clear tenant information and logout
   */
  const clearTenant = useCallback(async () => {
    setTenant(null);
    setUser(null);
    setError(null);
    await authService.logout();
  }, []);

  const value: TenantContextType = {
    tenant,
    user,
    loading,
    error,
    refreshTenant,
    clearTenant,
    isSuspended
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
};

/**
 * Hook to use tenant context
 */
export const useTenant = () => {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context;
};
