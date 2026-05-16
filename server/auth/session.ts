import crypto from 'crypto';
import { getDb } from '../db/schema.js';
import type { Session, User } from '../types.js';
import { authConfig } from './config.js';

function rowToSession(row: any): Session {
  return {
    token: row.token,
    userId: row.user_id,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

export function createSession(userId: string): Session {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + authConfig.session.maxAgeMs).toISOString();
  getDb()
    .prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`)
    .run(token, userId, expiresAt);
  return { token, userId, createdAt: new Date().toISOString(), expiresAt };
}

export function getSessionUser(token: string): User | null {
  const row = getDb()
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    )
    .get(token) as any;
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? undefined,
    pictureUrl: row.picture_url ?? undefined,
    role: row.role,
    linkedPersonId: row.linked_person_id ?? null,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at ?? null,
  };
}

export function destroySession(token: string): void {
  getDb().prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export function destroySessionsForUser(userId: string): void {
  getDb().prepare(`DELETE FROM sessions WHERE user_id = ?`).run(userId);
}

export function pruneExpiredSessions(): void {
  getDb().prepare(`DELETE FROM sessions WHERE expires_at <= datetime('now')`).run();
}
