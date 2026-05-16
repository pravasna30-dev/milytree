import { getDb } from './schema.js';
import type { User, UserRole } from '../types.js';

function rowToUser(row: any): User {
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

export function getUserByEmail(email: string): User | null {
  const row = getDb()
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email.toLowerCase()) as any;
  return row ? rowToUser(row) : null;
}

export function getUserById(id: string): User | null {
  const row = getDb().prepare(`SELECT * FROM users WHERE id = ?`).get(id) as any;
  return row ? rowToUser(row) : null;
}

export interface CreateUserInput {
  id: string;
  email: string;
  name?: string;
  pictureUrl?: string;
  role?: UserRole;
}

export function createUser(input: CreateUserInput): User {
  getDb()
    .prepare(
      `INSERT INTO users (id, email, name, picture_url, role) VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.email.toLowerCase(),
      input.name ?? null,
      input.pictureUrl ?? null,
      input.role ?? 'read'
    );
  return getUserById(input.id)!;
}

export function listUsers(): User[] {
  const rows = getDb()
    .prepare(`SELECT * FROM users ORDER BY created_at ASC`)
    .all() as any[];
  return rows.map(rowToUser);
}

export function updateUserRole(id: string, role: UserRole): User | null {
  getDb().prepare(`UPDATE users SET role = ? WHERE id = ?`).run(role, id);
  return getUserById(id);
}

export function linkUserToPerson(id: string, personId: string | null): User | null {
  getDb()
    .prepare(`UPDATE users SET linked_person_id = ? WHERE id = ?`)
    .run(personId, id);
  return getUserById(id);
}

export function deleteUser(id: string): boolean {
  const info = getDb().prepare(`DELETE FROM users WHERE id = ?`).run(id);
  return info.changes > 0;
}

export function recordLogin(id: string): void {
  getDb()
    .prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`)
    .run(id);
}

export function countAdmins(): number {
  const row = getDb()
    .prepare(`SELECT COUNT(*) as n FROM users WHERE role = 'admin'`)
    .get() as { n: number };
  return row.n;
}
