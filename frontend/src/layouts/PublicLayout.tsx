import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Footer } from '../components/Footer';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/format';

export function PublicLayout({
  children,
  hideBottomNav = false,
}: {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-background ${hideBottomNav ? '' : 'pb-[88px] md:pb-0'}`}>
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant pt-safe">
        <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl h-16 md:h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-xl">
            <Link
              to="/"
              className="focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 rounded-md"
            >
              <Logo size="sm" />
            </Link>

            <nav aria-label="Navigasi desktop" className="hidden md:flex items-center gap-gutter-sm">
              {[
                { to: '/', label: 'Beranda', end: true },
                { to: '/map', label: 'Peta' },
                { to: '/reports', label: 'Laporan' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center min-h-[44px] px-gutter-lg rounded-md font-label text-body-md font-semibold transition-colors ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-background hover:text-on-surface'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-md">
            <Link
              to={user ? '/report' : '/login?redirect=/report'}
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-md font-semibold hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_location_alt
              </span>
              <span>Laporkan Sampah</span>
            </Link>

            {!user ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md border border-primary bg-surface text-primary font-label text-body-md font-semibold hover:bg-primary-container transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
              >
                Masuk / Daftar
              </Link>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={menuOpen}
                  aria-controls="user-avatar-menu"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-gutter-xs min-h-[44px] pl-1 pr-2 rounded-full border border-outline-variant bg-surface hover:bg-background transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
                >
                  <span className="w-9 h-9 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden sm:inline font-label text-body-md font-medium text-on-surface max-w-[140px] truncate">
                    {user.name}
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                {menuOpen && (
                  <div
                    id="user-avatar-menu"
                    className="absolute right-0 mt-gutter-sm w-52 bg-surface border border-outline-variant rounded-lg shadow-lg py-gutter-xs z-40"
                  >
                    <div className="px-gutter-lg py-gutter-sm border-b border-outline-variant">
                      <p className="font-label text-body-md font-semibold text-on-surface truncate">
                        {user.name}
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/my-reports"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-gutter-sm min-h-[44px] px-gutter-lg font-body text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        assignment_ind
                      </span>
                      <span>Laporan Saya</span>
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-gutter-sm min-h-[44px] px-gutter-lg font-body text-body-md text-primary font-semibold hover:bg-background"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          admin_panel_settings
                        </span>
                        <span>Dashboard Admin</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-gutter-sm min-h-[44px] px-gutter-lg font-body text-body-md text-error font-semibold hover:bg-error-container/30 text-left"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        logout
                      </span>
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">{children}</main>

      <Footer />

      {!hideBottomNav && (
        <nav
          aria-label="Navigasi utama"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-outline-variant px-gutter-sm py-gutter-sm pb-safe"
        >
          <ul className="grid grid-cols-4 items-center gap-gutter-xs max-w-[430px] mx-auto">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-label-md ${
                    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}
                      aria-hidden="true"
                    >
                      home
                    </span>
                    <span>Beranda</span>
                  </>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/map"
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-label-md ${
                    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}
                      aria-hidden="true"
                    >
                      map
                    </span>
                    <span>Peta</span>
                  </>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/reports"
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-label-md ${
                    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}
                      aria-hidden="true"
                    >
                      list_alt
                    </span>
                    <span>Laporan</span>
                  </>
                )}
              </NavLink>
            </li>
            <li>
              <Link
                to={user ? '/report' : '/login?redirect=/report'}
                className="flex flex-col items-center justify-center min-h-[48px] rounded-full bg-primary text-on-primary shadow-sm font-label text-label-md hover:bg-primary-dark"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add_a_photo
                </span>
                <span>Laporkan</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
