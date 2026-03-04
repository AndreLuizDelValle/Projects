import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

function Item({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `block rounded px-3 py-2 text-sm ${isActive ? 'bg-white/15 text-white' : 'text-gray-300 hover:bg-white/10'}`
      }
    >
      {label}
    </NavLink>
  );
}

export function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <div className="flex min-h-screen">
        <aside className="w-64 border-r border-white/10 bg-[#0a0f1c] p-4">
          <div className="mb-6">
            <div className="text-lg font-semibold text-white">Workshop</div>
            <div className="text-xs text-gray-400">Admin panel</div>
          </div>
          <nav className="space-y-1">
            <Item to="/app" label="Dashboard" />
            <Item to="/app/clientes" label="Clients" />
            <Item to="/app/veiculos" label="Vehicles" />
            <Item to="/app/ordens" label="Service Orders" />
            <Item to="/app/pecas" label="Parts / Inventory" />
            <Item to="/app/financeiro" label="Finance" />
            <Item to="/app/configuracoes" label="Settings" />
          </nav>
          <div className="mt-6 border-t border-white/10 pt-3 text-sm text-gray-300">
            <div className="font-medium text-white">{user?.name || '—'}</div>
            <div className="text-xs text-gray-400">{user?.role || '—'}</div>
            <button onClick={logout} className="mt-3 w-full rounded bg-white/10 px-3 py-2 text-white hover:bg-white/15">
              Sign out
            </button>
          </div>
        </aside>
        <div className="flex-1">
          <header className="border-b border-white/10 bg-[#0a0f1c] px-6 py-4 text-sm text-gray-300">
            Mechanical Workshop Management System
          </header>
          <main className="px-6 py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
