import type { Request, Response, NextFunction } from 'express';
import type { UserRole } from '../types.js';
import { authConfig } from './config.js';
import { getSessionUser } from './session.js';

// Role hierarchy: admin > write > read. A required role of 'write' is satisfied
// by 'write' OR 'admin'. 'read' is satisfied by any authenticated user.
const ROLE_RANK: Record<UserRole, number> = { read: 1, write: 2, admin: 3 };

function readSessionToken(req: Request): string | null {
  return req.cookies?.[authConfig.session.cookieName] ?? null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (authConfig.authDisabled) {
    return next();
  }
  const token = readSessionToken(req);
  if (!token) {
    res.status(401).json({ success: false, error: 'Not authenticated' });
    return;
  }
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ success: false, error: 'Session expired or invalid' });
    return;
  }
  req.user = user;
  next();
}

export function requireRole(min: UserRole) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (authConfig.authDisabled) {
      return next();
    }
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }
    if (ROLE_RANK[req.user.role] < ROLE_RANK[min]) {
      res
        .status(403)
        .json({ success: false, error: `Requires role: ${min} (have: ${req.user.role})` });
      return;
    }
    next();
  };
}

// Convenience: attach req.user if a valid session exists, but don't 401 if not.
export function attachUser(req: Request, _res: Response, next: NextFunction): void {
  const token = readSessionToken(req);
  if (token) {
    const user = getSessionUser(token);
    if (user) req.user = user;
  }
  next();
}
