import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import type { UserRole } from '../lib/types';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  requireRole?: UserRole;
}

export default function ProtectedRoute({ children, requireRole = 'read' }: Props) {
  const { user, loading, hasRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-zinc-400">
        Loading…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasRole(requireRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md text-center p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800">
          <h2 className="text-xl font-semibold text-zinc-100 mb-2">Access denied</h2>
          <p className="text-sm text-zinc-400">
            This page requires <span className="text-emerald-400">{requireRole}</span>{' '}
            access. Your role is{' '}
            <span className="text-zinc-200">{user.role}</span>. Ask an admin to upgrade
            you.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
