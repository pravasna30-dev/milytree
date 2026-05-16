import type { Request, Response, NextFunction } from 'express';
import { requireAuth, requireRole } from './middleware.js';
import type { UserRole } from '../types.js';

// Method-based RBAC: GET=read, POST/PUT/PATCH=write, DELETE=admin (by default).
// Mount this once before the resource router and existing route files stay untouched.
export function methodBasedRbac(overrides: Partial<Record<string, UserRole>> = {}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const m = req.method.toUpperCase();
    const required: UserRole =
      overrides[m] ??
      (m === 'GET' || m === 'HEAD'
        ? 'read'
        : m === 'DELETE'
        ? 'admin'
        : 'write');
    requireAuth(req, res, (err?: unknown) => {
      if (err) return next(err);
      requireRole(required)(req, res, next);
    });
  };
}
