import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { extractApiError } from '../../services/api';
import { User } from '../../types';
import { Banner } from '../Banner';
import { Logo } from '../Logo';
import { useToast } from '../ui/Toast';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (user: User) => void;
  notice?: string;
}

export function LoginModal({ open, onClose, onSuccess, notice }: LoginModalProps) {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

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
      showToast(`Selamat datang kembali, ${user.name}!`, 'success');
      onClose();
      onSuccess?.(user);
    } catch (err) {
      setError(extractApiError(err, 'Email atau password salah.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-scale-in">
        <button
          type="button"
          aria-label="Tutup modal masuk"
          onClick={onClose}
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center text-center gap-2 pb-4 border-b border-slate-100">
          <Logo variant="full" size="sm" />
          <h2 id="login-modal-title" className="font-display font-bold text-xl text-navy-900 mt-1">
            Masuk ke LaporSampah
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Masuk untuk mengirim laporan titik sampah dan memantau statusnya.
          </p>
        </div>

        <div className="mt-4 space-y-4">
          {notice && <Banner variant="info">{notice}</Banner>}
          {error && <Banner variant="error">{error}</Banner>}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="modal-login-email" className="block text-xs font-bold text-navy-900 mb-1.5">
                Alamat Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                <input
                  id="modal-login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-forest-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="modal-login-password" className="block text-xs font-bold text-navy-900 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
                <input
                  id="modal-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-forest-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-navy-900"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] py-3 rounded-xl bg-forest-600 hover:bg-forest-700 disabled:opacity-60 text-white font-bold text-sm shadow-glow transition-all"
            >
              {submitting ? 'Memproses...' : 'Masuk Akun'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 pt-1">
            Belum punya akun?{' '}
            <Link
              to="/register"
              onClick={onClose}
              className="font-bold text-forest-700 hover:underline"
            >
              Daftar Akun Warga
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
