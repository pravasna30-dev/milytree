import { useEffect, useState } from 'react';
import { Shield, Trash2, Link2, Link2Off } from 'lucide-react';
import type { Person, User, UserRole } from '../lib/types';
import { admin, persons as personsApi } from '../lib/api';
import { useAuth } from '../lib/auth';

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] = [
  { value: 'admin', label: 'Admin', description: 'Everything + user management' },
  { value: 'write', label: 'Write', description: 'View, add, and edit family members' },
  { value: 'read', label: 'Read', description: 'View only' },
];

export default function AdminPanel() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const [u, p] = await Promise.all([admin.listUsers(), personsApi.list()]);
      setUsers(u);
      setPersons(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const changeRole = async (id: string, role: UserRole) => {
    setPendingId(id);
    setError(null);
    try {
      await admin.setRole(id, role);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPendingId(null);
    }
  };

  const linkPerson = async (id: string, personId: string | null) => {
    setPendingId(id);
    setError(null);
    try {
      await admin.linkPerson(id, personId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPendingId(null);
    }
  };

  const remove = async (u: User) => {
    if (!confirm(`Remove ${u.email}? Their sessions will be terminated.`)) return;
    setPendingId(u.id);
    setError(null);
    try {
      await admin.deleteUser(u.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPendingId(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-zinc-400">Loading…</div>;
  }

  return (
    <div className="p-8 max-w-6xl">
      <header className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
          <Shield className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Admin Panel</h1>
          <p className="text-sm text-zinc-400">
            Assign Gmail accounts to roles. New users default to <em>read</em>.
          </p>
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-900/60 text-left text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Linked Person</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {users.map((u) => {
              const isMe = me?.id === u.id;
              const busy = pendingId === u.id;
              return (
                <tr key={u.id} className={busy ? 'opacity-50' : ''}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.pictureUrl ? (
                        <img
                          src={u.pictureUrl}
                          alt=""
                          className="w-8 h-8 rounded-full"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs text-zinc-200">
                          {u.email[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-zinc-100">{u.name ?? u.email}</p>
                        <p className="text-xs text-zinc-500">{u.email}</p>
                      </div>
                      {isMe && (
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                          you
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      disabled={busy}
                      onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label} — {r.description}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={u.linkedPersonId ?? ''}
                        disabled={busy}
                        onChange={(e) => linkPerson(u.id, e.target.value || null)}
                        className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-100 text-sm focus:outline-none focus:border-emerald-500 max-w-[200px]"
                      >
                        <option value="">— not linked —</option>
                        {persons.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.firstName} {p.lastName}
                          </option>
                        ))}
                      </select>
                      {u.linkedPersonId ? (
                        <Link2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Link2Off className="w-4 h-4 text-zinc-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {u.lastLoginAt
                      ? new Date(u.lastLoginAt + 'Z').toLocaleString()
                      : 'never'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => remove(u)}
                      disabled={busy || isMe}
                      title={isMe ? "Can't remove yourself" : 'Remove user'}
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-zinc-500 mt-6">
        Tip: To bootstrap the first admin, set{' '}
        <code className="px-1.5 py-0.5 bg-zinc-800 rounded">BOOTSTRAP_ADMIN_EMAILS</code>{' '}
        in <code className="px-1.5 py-0.5 bg-zinc-800 rounded">.env</code> before that
        user's first login.
      </p>
    </div>
  );
}
