import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Camera,
  ChevronDown,
  ClipboardList,
  FileText,
  Home,
  LogOut,
  Map as MapIcon,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/format';

interface PublicLayoutProps {
  children: React.ReactNode;
  hideBottomNav?: boolean;
  onOpenReportModal?: () => void;
  onOpenLoginModal?: () => void;
}

export function PublicLayout({
  children,
  onOpenReportModal,
  onOpenLoginModal,
}: PublicLayoutProps) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
    setMobileNavOpen(false);
    await logout();
    navigate('/');
  };

  const handleReportAction = () => {
    setMobileNavOpen(false);
    if (onOpenReportModal) {
      onOpenReportModal();
      return;
    }
    navigate(user ? '/report' : '/login?redirect=/report');
  };

  const handleLoginAction = () => {
    setMobileNavOpen(false);
    if (onOpenLoginModal) {
      onOpenLoginModal();
      return;
    }
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Beranda', end: true, icon: Home },
    { to: '/map', label: 'Peta Sebaran', icon: MapIcon },
    { to: '/reports', label: 'Daftar Laporan', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-navy-900">
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 pt-safe transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            <Link
              to="/"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/40 rounded-2xl"
            >
              <Logo
                variant="icon"
                size="md"
                subtitle="Laporkan • Bersihkan • Kota Lebih Sehat"
              />
            </Link>

            <nav
              aria-label="Navigasi desktop"
              className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 min-h-[40px] ${
                        isActive
                          ? 'bg-white text-forest-800 font-semibold shadow-sm'
                          : 'text-slate-600 font-medium hover:text-navy-900 hover:bg-white/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`w-4 h-4 ${isActive ? 'text-forest-600' : 'text-slate-400'}`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="hidden sm:flex items-center gap-3">
              <button
                type="button"
                onClick={handleReportAction}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-forest-600 hover:bg-forest-700 active:scale-95 text-white font-semibold text-sm shadow-glow transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/50"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Laporkan Sampah</span>
              </button>

              {!user ? (
                <button
                  type="button"
                  onClick={handleLoginAction}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-slate-50 text-navy-900 border border-slate-200 font-semibold text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/40"
                >
                  Masuk
                </button>
              ) : (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-controls="user-avatar-menu"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-2 min-h-[44px] pl-1.5 pr-3 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/40"
                  >
                    <span className="w-8 h-8 rounded-full bg-forest-600 text-white text-xs font-bold flex items-center justify-center">
                      {getInitials(user.name)}
                    </span>
                    <span className="hidden lg:inline text-sm font-semibold text-navy-900 max-w-[130px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </button>

                  {menuOpen && (
                    <div
                      id="user-avatar-menu"
                      className="animate-scale-in origin-top-right absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-elevated py-2 z-50"
                    >
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-bold text-navy-900 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/my-reports"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 min-h-[44px] px-4 text-sm text-navy-900 hover:bg-slate-50 transition-colors"
                      >
                        <FileText className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        <span>Laporan Saya</span>
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 min-h-[44px] px-4 text-sm text-forest-700 font-semibold hover:bg-forest-50 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-forest-600" aria-hidden="true" />
                          <span>Dashboard Admin</span>
                        </Link>
                      )}
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 min-h-[44px] px-4 text-sm text-red-600 font-semibold hover:bg-red-50 text-left transition-colors"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label={mobileNavOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-xl text-navy-900 hover:bg-slate-100 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/40"
            >
              {mobileNavOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div
            id="mobile-menu"
            className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-5 space-y-1.5 shadow-lg animate-fade-in"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 min-h-[44px] px-4 rounded-xl text-sm transition-colors ${
                    isActive
                      ? 'bg-forest-50 text-forest-800 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 font-medium'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {user && (
              <>
                <NavLink
                  to="/my-reports"
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 min-h-[44px] px-4 rounded-xl text-sm transition-colors ${
                      isActive
                        ? 'bg-forest-50 text-forest-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 font-medium'
                    }`
                  }
                >
                  Laporan Saya
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center gap-2.5 min-h-[44px] px-4 rounded-xl text-sm font-semibold text-forest-700 hover:bg-forest-50"
                  >
                    Dashboard Admin
                  </NavLink>
                )}
              </>
            )}

            <div className="pt-3 flex flex-col gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleReportAction}
                className="w-full min-h-[44px] py-3 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Laporkan Sampah Sekarang</span>
              </button>
              {!user ? (
                <button
                  type="button"
                  onClick={handleLoginAction}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 font-semibold text-sm"
                >
                  Masuk Akun
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm"
                >
                  Keluar ({user.name})
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full">{children}</main>

      <Footer />
    </div>
  );
}
