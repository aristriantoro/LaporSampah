import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Globe, Inbox, LogOut, Map as MapIcon, Menu } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/format';

export function AdminLayout({
  children,
  title = 'Dashboard Admin',
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="flex flex-col gap-6">
        <div className="px-1 border-b border-slate-200 pb-4">
          <Logo variant="icon" size="sm" subtitle="Panel Admin" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Manajemen
          </span>
          <nav aria-label="Navigasi admin" className="flex flex-col gap-1.5">
            <NavLink
              to="/admin"
              end
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-forest-600 text-white shadow-glow'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              <Inbox className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Laporan Masuk</span>
            </NavLink>

            <NavLink
              to="/admin/map"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-forest-600 text-white shadow-glow'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Peta Sebaran</span>
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 pt-4 border-t border-slate-200">
        <Link
          to="/"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-navy-900 transition-colors"
        >
          <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Halaman Publik</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-navy-900">
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-white h-full border-r border-slate-200 shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu admin"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="font-display font-bold text-lg sm:text-xl text-navy-900 truncate">
              {title}
            </h1>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-sm font-semibold text-navy-900">{user.name}</span>
                <span className="text-[11px] text-forest-700 font-semibold">Administrator</span>
              </div>
              <span className="w-9 h-9 rounded-full bg-forest-600 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                {getInitials(user.name)}
              </span>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-[1200px] w-full mx-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
