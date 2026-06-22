import { NavLink, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const navItems = [
  { to: '/dashboard', icon: '◈', label: 'Dashboard' },
  { to: '/expenses', icon: '↗', label: 'Expenses' },
  { to: '/budget', icon: '◎', label: 'Budget' },
  { to: '/reports', icon: '▦', label: 'Reports' },
];

export default function Sidebar() {
  const { currentUser, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-ink-900 border-r border-ink-700 flex flex-col min-h-screen fixed left-0 top-0 z-20">
      {/* Logo */}
      <div className="p-6 border-b border-ink-700">
        <span className="font-display font-bold text-xl tracking-tight">
          <span className="text-lime-400">◈</span> Expensio
        </span>
      </div>

      {/* Current User Badge */}
      {currentUser && (
        <div className="px-4 py-3 mx-4 mt-4 bg-ink-800 rounded-xl border border-ink-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-lime-400/20 border border-lime-400/40 flex items-center justify-center text-lime-400 font-display font-bold text-sm">
              {currentUser.name[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-display font-semibold truncate">{currentUser.name}</p>
              <p className="text-xs text-zinc-500 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-2 text-xs text-zinc-500 hover:text-coral transition-colors w-full text-left"
          >
            ← Logout
          </button>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-display font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-lime-400/10 text-lime-400 border border-lime-400/20'
                  : 'text-zinc-400 hover:text-white hover:bg-ink-700'
              }`
            }
          >
            <span className="text-lg leading-none">{icon}</span>
            {label}
          </NavLink>
        ))}

        {currentUser?.role === 'ADMIN' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-display font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-sky/10 text-sky border border-sky/20'
                  : 'text-zinc-400 hover:text-white hover:bg-ink-700'
              }`
            }
          >
            <span className="text-lg leading-none">⬡</span>
            Admin
          </NavLink>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-ink-700">
        <p className="text-xs text-zinc-600 text-center">Expense Tracker v1.0</p>
      </div>
    </aside>
  );
}
