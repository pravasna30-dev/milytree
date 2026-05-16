import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User, UserRole } from './types';
import { auth } from './api';

interface AuthState {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (min: UserRole) => boolean;
}

const ROLE_RANK: Record<UserRole, number> = { read: 1, write: 2, admin: 3 };

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const me = await auth.me();
      setUser(me);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  const logout = async () => {
    await auth.logout();
    setUser(null);
  };

  const hasRole = (min: UserRole) =>
    !!user && ROLE_RANK[user.role] >= ROLE_RANK[min];

  return (
    <AuthContext.Provider value={{ user, loading, refresh, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
