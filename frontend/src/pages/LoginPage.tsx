import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { Banner } from '../components/Banner';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setError('Masukkan password Anda.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(trimmedEmail, password);
      if (redirectParam && redirectParam.startsWith('/')) {
        navigate(redirectParam, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, 'Email atau password salah.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-navy-900 text-sm font-semibold hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Beranda</span>
        </Link>
        <Link to="/" className="rounded-xl">
          <Logo variant="icon" size="sm" subtitle="" />
        </Link>
        <div className="w-[44px] sm:w-[96px]" aria-hidden="true" />
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[440px] animate-fade-up flex flex-col gap-5">
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col gap-5">
            <div className="flex flex-col items-center text-center gap-2">
              <Logo variant="full" size="sm" />
              <div>
                <h1 className="font-display font-extrabold text-2xl text-navy-900 mt-1">
                  Selamat Datang Kembali
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Masuk ke akun LaporSampah untuk melaporkan titik sampah dan memantau statusnya.
                </p>
              </div>
            </div>

            {error && <Banner variant="error">{error}</Banner>}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-navy-900 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-forest-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="text-xs font-bold text-navy-900">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotNote((v) => !v)}
                    className="text-xs font-semibold text-forest-700 hover:underline"
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full min-h-[46px] pl-10 pr-12 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-forest-500 focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-1.5 min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {showForgotNote && (
                <Banner variant="info">
                  Reset password mandiri belum tersedia pada prototipe ini. Hubungi pengembang untuk reset akun Anda.
                </Banner>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] mt-1 rounded-xl bg-forest-600 hover:bg-forest-700 disabled:opacity-60 text-white font-bold text-sm shadow-glow transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Memproses…' : 'Masuk'}</span>
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-500">
                Belum punya akun?{' '}
                <Link
                  to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
                  className="text-forest-700 font-bold hover:underline"
                >
                  Daftar sekarang
                </Link>
              </p>
            </div>
          </section>

          <p className="text-center text-xs text-slate-500">
            Laporkan • Bersihkan • Kota Lebih Sehat — Kota Bandar Lampung
          </p>
        </div>
      </main>
    </div>
  );
}
