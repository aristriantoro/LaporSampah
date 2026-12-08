import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Logo } from '../components/Logo';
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
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-background ${hideBottomNav ? '' : 'pb-[84px] md:pb-0'}`}>
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant pt-safe">
        <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className="focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 rounded-md"
            >
              <Logo size="sm" subtitle="Temukan. Laporkan. Bersihkan." />
            </Link>

            <nav aria-label="Navigasi desktop" className="hidden md:flex items-center gap-1">
              {[
                { to: '/', label: 'Beranda', end: true, icon: 'home' },
                { to: '/map', label: 'Peta Sebaran', icon: 'map' },
                { to: '/reports', label: 'Daftar Laporan', icon: 'list_alt' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-md font-label text-body-md font-semibold transition-all duration-state-change ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-background hover:text-on-surface'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={user ? '/report' : '/login?redirect=/report'}
              className="hidden md:inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold shadow-sm hover:bg-primary-dark active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                add_location_alt
              </span>
              <span>Laporkan Sampah</span>
            </Link>

            {!user ? (
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-[42px] px-4 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:border-primary/40 hover:bg-primary-container/50 hover:text-primary transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
              >
                Masuk
              </Link>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  aria-expanded={menuOpen}
                  aria-controls="user-avatar-menu"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 min-h-[42px] pl-1 pr-2.5 rounded-full border border-outline-variant bg-surface hover:bg-background transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
                >
                  <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-label text-label-md font-bold flex items-center justify-center">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden sm:inline font-label text-body-md font-medium text-on-surface max-w-[130px] truncate">
                    {user.name}
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                {menuOpen && (
                  <div
                    id="user-avatar-menu"
                    className="animate-scale-in origin-top-right absolute right-0 mt-2 w-56 bg-surface border border-outline-variant rounded-lg shadow-elevated py-1.5 z-40"
                  >
                    <div className="px-4 py-2.5 border-b border-outline-variant">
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
                      className="flex items-center gap-2.5 min-h-[42px] px-4 font-body text-body-md text-on-surface hover:bg-background transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                        assignment_ind
                      </span>
                      <span>Laporan Saya</span>
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 min-h-[42px] px-4 font-body text-body-md text-primary font-semibold hover:bg-primary-container/40 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          admin_panel_settings
                        </span>
                        <span>Dashboard Admin</span>
                      </Link>
                    )}
                    <div className="my-1 border-t border-outline-variant" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 min-h-[42px] px-4 font-body text-body-md text-error font-semibold hover:bg-error-container/30 text-left transition-colors"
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
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-outline-variant px-2 py-2 pb-safe shadow-elevated"
        >
          <ul className="grid grid-cols-4 items-center gap-1 max-w-[430px] mx-auto">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-[11px] font-semibold transition-colors ${
                    isActive ? 'text-primary bg-primary-container/50' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[21px] ${isActive ? 'icon-filled' : ''}`}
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
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-[11px] font-semibold transition-colors ${
                    isActive ? 'text-primary bg-primary-container/50' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[21px] ${isActive ? 'icon-filled' : ''}`}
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
                  `flex flex-col items-center justify-center min-h-[48px] rounded-md font-label text-[11px] font-semibold transition-colors ${
                    isActive ? 'text-primary bg-primary-container/50' : 'text-on-surface-variant hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`material-symbols-outlined text-[21px] ${isActive ? 'icon-filled' : ''}`}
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
                className="flex flex-col items-center justify-center min-h-[48px] rounded-md bg-primary text-on-primary shadow-sm font-label text-[11px] font-semibold hover:bg-primary-dark transition-colors"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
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
