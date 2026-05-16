import { Outlet, NavLink, Link } from 'react-router-dom';
import { TreePine, Map, Users, Home, Plus, GitFork, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../lib/auth';

const navItems = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/tree', icon: TreePine, label: 'Family Tree' },
  { to: '/people', icon: Users, label: 'People' },
  { to: '/map', icon: Map, label: 'World Map' },
  { to: '/path', icon: GitFork, label: 'Path Finder' },
];

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const canWrite = hasRole('write');
  const isAdmin = hasRole('admin');

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-zinc-800/50 flex flex-col fixed h-screen z-50">
        {/* Logo */}
        <Link to="/" className="p-6 flex items-center gap-3 border-b border-zinc-800/50">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <TreePine className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gradient">MilyTree</h1>
            <p className="text-[10px] text-zinc-500 tracking-widest uppercase">Family Heritage</p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`
              }
            >
              <Shield className="w-5 h-5" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Add Person button */}
        {canWrite && (
          <div className="p-4 border-t border-zinc-800/50">
            <Link
              to="/person/new"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Person
            </Link>
          </div>
        )}

        {/* User card */}
        {user && (
          <div className="p-4 border-t border-zinc-800/50 flex items-center gap-3">
            {user.pictureUrl ? (
              <img
                src={user.pictureUrl}
                alt=""
                className="w-9 h-9 rounded-full"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-xs text-zinc-200">
                {user.email[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-200 truncate">{user.name ?? user.email}</p>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{user.role}</p>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64">
        <Outlet />
      </main>
    </div>
  );
}
