import { LogOut, Moon, Sun, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/history', label: 'History' },
  { to: '/admin', label: 'Admin', adminOnly: true }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('zwm_theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('zwm_theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <div className="min-h-screen text-slate-950 dark:text-white">
      <header className="sticky top-0 z-30 border-b border-white/30 bg-white/55 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/55">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-black">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-forest via-trust to-urgency text-white">
              <UtensilsCrossed size={21} />
            </span>
            <span>Zero-Waste</span>
          </div>
          <nav className="ml-auto flex flex-wrap items-center gap-1">
            {links
              .filter((link) => !link.adminOnly || user?.role === 'admin')
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                        : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/10'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
          </nav>
          <button className="btn-ghost px-3" title="Toggle theme" onClick={() => setDark((value) => !value)}>
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            className="btn-ghost px-3"
            title="Logout"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
