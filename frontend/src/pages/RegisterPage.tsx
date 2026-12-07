import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../services/api';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }
    if (!privacyAccepted) {
      setError('Anda harus menyetujui kebijakan privasi singkat.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        privacyAccepted: true,
      });
      if (redirectParam && redirectParam.startsWith('/')) {
        navigate(redirectParam, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, 'Pendaftaran gagal. Silakan periksa data Anda.'));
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
              Daftar Akun Warga
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
              Buat akun untuk melaporkan titik sampah di Kota Bandar Lampung.
            </p>
          </div>

          {error && <Banner variant="error">{error}</Banner>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Nama Lengkap</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Rina Putri"
                className="w-full h-[48px] px-gutter-lg rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full h-[48px] px-gutter-lg rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="reg-password" className="font-label text-label-md text-on-surface">
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full h-[48px] pl-gutter-lg pr-[52px] rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30"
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
              <span className="font-body text-body-md text-on-surface-variant">Minimal 8 karakter</span>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Konfirmasi Password</span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full h-[48px] px-gutter-lg rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <label className="flex items-start gap-gutter-sm min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-1 w-[20px] h-[20px] rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-md text-on-surface-variant">
                  Saya menyetujui{' '}
                  <button
                    type="button"
                    onClick={() => setShowPrivacyInfo((v) => !v)}
                    className="text-primary font-semibold hover:underline"
                  >
                    kebijakan privasi singkat
                  </button>{' '}
                  penggunaan nama, email, dan lokasi laporan untuk prototipe LaporSampah.
                </span>
              </label>

              {showPrivacyInfo && (
                <div className="bg-background border border-outline-variant rounded-md p-gutter-md font-body text-body-md text-on-surface-variant">
                  Nama dan email Anda hanya digunakan untuk menelusuri akuntabilitas laporan dan tidak pernah ditampilkan kepada publik. Metadata EXIF foto dihapus otomatis di server, dan koordinat publik digeneralisasi. Anda dapat meminta penghapusan akun kepada pengembang (rujukan UU No. 27 Tahun 2022).
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center w-full h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 disabled:bg-neutral-container disabled:text-on-neutral-container disabled:cursor-not-allowed mt-gutter-xs"
            >
              {submitting ? 'Mendaftarkan…' : 'Daftar'}
            </button>
          </form>

          <p className="font-body text-body-md text-on-surface-variant text-center">
            Sudah punya akun?{' '}
            <Link
              to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
              className="text-primary font-semibold hover:underline"
            >
              Masuk
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
