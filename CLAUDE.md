# MilyTree

Family heritage app for ~200–500 relatives, with Tamil language, Vedic astrology, and geographic visualization.

## Stack
- **DB**: SQLite via `better-sqlite3` (graph model — persons=nodes, relationships=edges). Schema in `server/db/schema.ts`.
- **Server**: Express 5 on port 3001, REST under `/api/*`. Entry: `server/index.ts`.
- **Client**: React 19 + Vite + Tailwind (dark theme), React Flow for tree, Leaflet for map. Entry: `src/main.tsx`.
- **MCP**: stdio server in `server/mcp/server.ts`, registered in `.mcp.json`.
- **CLI**: Commander.js in `cli/index.ts`.

## Run
- `npm run dev` — server + client in parallel
- `npm run db:seed` — populate sample data
- `npm run mcp` — start MCP server
- `npm run cli -- <cmd>` — list, search, show, tree, path, stats, export

## Auth & RBAC
- **Google OAuth** via `google-auth-library`. Flow: `/auth/google` → Google → `/auth/google/callback` → HTTP-only session cookie (`mt_sid`).
- **Roles**: `admin` > `write` > `read`. Method-based RBAC on resource routes (GET=read, POST/PUT=write, DELETE=admin) lives in `server/auth/rbac.ts` and is mounted in `server/index.ts` — existing route files (`persons.ts`, `relationships.ts`, `photos.ts`) stay auth-unaware.
- **Sessions** stored in SQLite (`sessions` table), pruned hourly. Logout / role demotion destroys sessions immediately.
- **Bootstrap**: `BOOTSTRAP_ADMIN_EMAILS` env var makes those Gmails admin on first login. After that, manage roles in `/admin`.
- **Dev escape hatch**: `AUTH_DISABLED=true` skips all auth — only for early development before Google credentials are set up.
- **`req.user`** is typed in `server/types.ts` via `declare global` augmentation. Always check it inside `requireAuth`-protected routes; it's `undefined` elsewhere.
- **Frontend**: `AuthProvider` in `src/lib/auth.tsx` exposes `useAuth()` → `{ user, loading, refresh, logout, hasRole }`. `<ProtectedRoute requireRole="write">` gates a subtree. UI elements that mutate (Add Person, Admin nav) check `hasRole()` before rendering.

## Conventions
- **Graph model is sacred.** Persons are nodes, relationships are edges. New relationship types go in `server/types.ts` (`RELATIONSHIP_TYPES`) and need a Tamil translation in `TAMIL_RELATIONSHIP_NAMES` and an inverse in `INVERSE_RELATIONSHIPS`.
- **Tamil-first.** Every relationship type and (where possible) every person field has a Tamil counterpart. Don't drop Tamil fields when adding features.
- **Astrology fields are first-class**, not metadata. Nakshatra, rasi, lagnam, tithi, yogam, karanam, tamil_month, tamil_year are dedicated columns — don't shove them into `notes`.
- **DB column naming is snake_case**; TS types are camelCase. Conversion happens in `server/db/graph.ts`.
- **IDs are UUIDs** (`uuid` package). Never use auto-increment integers.
- **Recursive CTEs** power graph traversal (BFS path-finding, ancestors, descendants). Don't switch to in-memory traversal — the SQL approach scales.
- **Family data is sensitive.** `data/*.db` and `public/uploads/*` are gitignored. Never commit them.

## When extending the Person schema
1. Add the column to `server/db/schema.ts` (SQL `CREATE TABLE`) — guard with `ALTER TABLE … ADD COLUMN` migration if data exists.
2. Add the field to `Person` interface in `server/types.ts`.
3. Update `mapRowToPerson`/`mapPersonToRow` in `server/db/graph.ts` if names differ.
4. Update the add-person skill so future natural-language additions know about the field.
5. Update `PersonForm.tsx` if it should be user-editable in the UI.

## Don't
- Don't mock the DB in any future tests — use a real in-memory SQLite instance.
- Don't introduce ORM (Prisma/Drizzle) without explicit discussion — the hand-written SQL is intentional for graph queries.
- Don't add error handling/fallbacks for impossible states; trust internal callers.
