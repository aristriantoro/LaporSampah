import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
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
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Masukkan alamat email yang valid.');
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
        email: trimmedEmail,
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
        <div className="w-full max-w-[460px] animate-fade-up flex flex-col gap-5">
          <section className="bg-surface border border-outline-variant rounded-xl p-6 sm:p-8 shadow-card flex flex-col gap-5">
            <div className="flex flex-col items-center text-center gap-3">
              <Logo size="md" showText={false} />
              <div>
                <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
                  Daftar Akun Warga
                </h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
                  Buat akun untuk melaporkan titik sampah di Kota Bandar Lampung.
                </p>
              </div>
            </div>

            {error && <Banner variant="error">{error}</Banner>}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Nama Lengkap</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rina Putri"
                    className="w-full h-[46px] pl-11 pr-4 rounded-md border border-outline bg-surface text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Alamat Email</span>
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
                <label htmlFor="reg-password" className="font-label text-label-md text-on-surface">
                  Password
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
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
                <span className="font-body text-label-md text-on-surface-variant">
                  Gunakan minimal 8 karakter untuk keamanan akun.
                </span>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Konfirmasi Password</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock_reset
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full h-[46px] pl-11 pr-4 rounded-md border border-outline bg-surface text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-all"
                  />
                </div>
              </label>

              <div className="flex flex-col gap-2 pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 w-[18px] h-[18px] rounded-sm border-outline text-primary focus:ring-primary accent-primary"
                  />
                  <span className="font-body text-body-md text-on-surface-variant leading-snug">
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
                  <div className="animate-fade-in bg-background border border-outline-variant rounded-md p-3.5 font-body text-label-md text-on-surface-variant leading-relaxed">
                    Nama dan email Anda hanya digunakan untuk menelusuri akuntabilitas laporan dan tidak pernah ditampilkan kepada publik. Metadata EXIF foto dihapus otomatis di server, dan koordinat publik digeneralisasi. Anda dapat meminta penghapusan akun kepada pengembang (rujukan UU No. 27 Tahun 2022).
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                icon="person_add"
                className="mt-1"
              >
                {submitting ? 'Mendaftarkan…' : 'Daftar'}
              </Button>
            </form>

            <div className="pt-4 border-t border-outline-variant text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Sudah punya akun?{' '}
                <Link
                  to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
                  className="text-primary font-semibold hover:underline"
                >
                  Masuk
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
