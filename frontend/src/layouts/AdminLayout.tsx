import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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

  // Sidebar hanya berisi: Laporan Masuk, Peta Sebaran, Keluar (sesuai Master Prompt & PRD)
  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-gutter-lg">
      <div className="flex flex-col gap-gutter-xl">
        <div className="px-gutter-sm">
          <Logo size="sm" subtitle="Panel Admin" />
        </div>

        <nav aria-label="Navigasi admin" className="flex flex-col gap-gutter-xs">
          <NavLink
            to="/admin"
            end
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-gutter-md min-h-[48px] px-gutter-lg rounded-md font-label text-body-md font-semibold transition-colors ${
                isActive
                  ? 'bg-primary-container text-on-primary-container'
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
              `flex items-center gap-gutter-md min-h-[48px] px-gutter-lg rounded-md font-label text-body-md font-semibold transition-colors ${
                isActive
                  ? 'bg-primary-container text-on-primary-container'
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

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-gutter-md min-h-[48px] px-gutter-lg rounded-md font-label text-body-md font-semibold text-error hover:bg-error-container/40 transition-colors text-left"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          logout
        </span>
        <span>Keluar</span>
      </button>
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
            className="fixed inset-0 bg-on-surface/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-surface h-full border-r border-outline-variant shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-outline-variant px-gutter-lg lg:px-gutter-xl flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              aria-label="Buka menu admin"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-[44px] h-[44px] rounded-md border border-outline-variant bg-surface flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>
            <h1 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
              {title}
            </h1>
          </div>

          {user && (
            <div className="flex items-center gap-gutter-sm">
              <span className="w-9 h-9 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center">
                {getInitials(user.name)}
              </span>
              <span className="hidden sm:inline font-label text-body-md font-medium text-on-surface">
                {user.name}
              </span>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-[1184px] w-full mx-auto p-page-margin md:p-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
