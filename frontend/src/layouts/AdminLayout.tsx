import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
        <div className="px-2 py-1 border-b border-outline-variant pb-4">
          <Logo size="sm" subtitle="Panel Admin" />
        </div>

        <div className="flex flex-col gap-1">
          <span className="px-3 pb-1 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
            Manajemen
          </span>
          <nav aria-label="Navigasi admin" className="flex flex-col gap-1">
            <NavLink
              to="/admin"
              end
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 min-h-[44px] px-3.5 rounded-md font-label text-body-md font-semibold transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-background hover:text-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`material-symbols-outlined text-[20px] ${isActive ? 'icon-filled' : ''}`}
                    aria-hidden="true"
                  >
                    inbox
                  </span>
                  <span>Laporan Masuk</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/admin/map"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 min-h-[44px] px-3.5 rounded-md font-label text-body-md font-semibold transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-background hover:text-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`material-symbols-outlined text-[20px] ${isActive ? 'icon-filled' : ''}`}
                    aria-hidden="true"
                  >
                    map
                  </span>
                  <span>Peta Sebaran</span>
                </>
              )}
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="flex flex-col gap-1 pt-4 border-t border-outline-variant">
        <Link
          to="/"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 min-h-[42px] px-3.5 rounded-md font-label text-body-md font-medium text-on-surface-variant hover:bg-background hover:text-on-surface transition-colors"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            public
          </span>
          <span>Halaman Publik</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 min-h-[44px] px-3.5 rounded-md font-label text-body-md font-semibold text-error hover:bg-error-container/40 transition-colors text-left"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            logout
          </span>
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      <aside className="hidden lg:block w-64 shrink-0 bg-surface border-r border-outline-variant">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-on-surface/50 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-surface h-full border-r border-outline-variant shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur-md border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu admin"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-[40px] h-[40px] rounded-md border border-outline-variant bg-surface flex items-center justify-center hover:bg-background transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>
            <h1 className="font-title text-[18px] sm:text-title-lg text-on-surface truncate" data-design-text-token="title-lg">
              {title}
            </h1>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="font-label text-body-md font-semibold text-on-surface">
                  {user.name}
                </span>
                <span className="font-label text-[11px] text-primary font-semibold">
                  Administrator
                </span>
              </div>
              <span className="w-9 h-9 rounded-full bg-primary text-on-primary font-label text-label-md font-bold flex items-center justify-center shadow-sm">
                {getInitials(user.name)}
              </span>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-[1200px] w-full mx-auto p-page-margin md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
