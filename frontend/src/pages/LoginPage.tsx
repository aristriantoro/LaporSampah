import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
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
      <header className="bg-surface border-b border-outline-variant px-page-margin h-16 flex items-center justify-between">
        <Link
          to="/"
          aria-label="Kembali ke Beranda"
          className="w-[44px] h-[44px] rounded-md border border-outline-variant bg-surface flex items-center justify-center hover:bg-background focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
        </Link>
        <Logo size="sm" />
        <div className="w-[44px]" aria-hidden="true" />
      </header>

      <main className="flex-1 flex items-center justify-center p-page-margin md:p-gutter-xl">
        <section className="w-full max-w-md bg-surface border border-outline-variant rounded-lg p-gutter-xl shadow-[0_2px_8px_rgba(18,38,58,0.04)] flex flex-col gap-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
              Masuk ke LaporSampah
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
              Masuk untuk melaporkan titik sampah dan memantau status laporan Anda.
            </p>
          </div>

          {error && <Banner variant="error">{error}</Banner>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface" data-design-text-token="label-md">
                Email
              </span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full h-[48px] px-gutter-lg rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30 transition-colors"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full h-[48px] pl-gutter-lg pr-[52px] rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30 transition-colors"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-[4px] w-[44px] h-[44px] rounded-md flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotNote((v) => !v)}
                className="font-label text-body-md text-primary hover:underline min-h-[36px]"
              >
                Lupa password?
              </button>
            </div>

            {showForgotNote && (
              <Banner variant="info">
                Reset password mandiri belum tersedia pada prototipe ini. Hubungi pengembang untuk reset akun Anda.
              </Banner>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center w-full h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 disabled:bg-neutral-container disabled:text-on-neutral-container disabled:cursor-not-allowed"
            >
              {submitting ? 'Memproses…' : 'Masuk'}
            </button>
          </form>

          <p className="font-body text-body-md text-on-surface-variant text-center">
            Belum punya akun?{' '}
            <Link
              to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
              className="text-primary font-semibold hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
