import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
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
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-surface border-b border-outline-variant px-page-margin md:px-gutter-xl h-16 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 h-[40px] px-3 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="hidden sm:inline">Beranda</span>
        </Link>
        <Link to="/" className="rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30">
          <Logo size="sm" />
        </Link>
        <div className="w-[40px] sm:w-[96px]" aria-hidden="true" />
      </header>

      <main className="flex-1 flex items-center justify-center p-page-margin md:p-gutter-xl">
        <div className="w-full max-w-[440px] animate-fade-up flex flex-col gap-5">
          <section className="bg-surface border border-outline-variant rounded-xl p-6 sm:p-8 shadow-card flex flex-col gap-6">
            <div className="flex flex-col items-center text-center gap-3">
              <Logo size="md" showText={false} />
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
                  Selamat Datang Kembali
                </h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
                  Masuk ke akun LaporSampah untuk melaporkan titik sampah dan memantau statusnya.
                </p>
              </div>
            </div>

            {error && <Banner variant="error">{error}</Banner>}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface" data-design-text-token="label-md">
                  Alamat Email
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full h-[46px] pl-11 pr-4 rounded-md border border-outline bg-surface text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all"
                  />
                </div>
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotNote((v) => !v)}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full h-[46px] pl-11 pr-12 rounded-md border border-outline bg-surface text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-1.5 w-[38px] h-[38px] rounded-md flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-background transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {showForgotNote && (
                <Banner variant="info">
                  Reset password mandiri belum tersedia pada prototipe ini. Hubungi pengembang untuk reset akun Anda.
                </Banner>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                icon="login"
                className="mt-1"
              >
                {submitting ? 'Memproses…' : 'Masuk'}
              </Button>
            </form>

            <div className="pt-4 border-t border-outline-variant text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Belum punya akun?{' '}
                <Link
                  to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
                  className="text-primary font-semibold hover:underline"
                >
                  Daftar sekarang
                </Link>
              </p>
            </div>
          </section>

          <p className="text-center font-body text-label-md text-on-surface-variant">
            Temukan. Laporkan. Bersihkan. — Kota Bandar Lampung
          </p>
        </div>
      </main>
    </div>
  );
}
