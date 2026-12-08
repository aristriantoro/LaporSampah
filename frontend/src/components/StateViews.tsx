import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Logo } from './Logo';

export function LoadingState({
  message = 'Memuat data…',
  cards = 3,
}: {
  message?: string;
  cards?: number;
}) {
  return (
    <div className="flex flex-col gap-5 animate-fade-in" aria-busy="true">
      <div className="flex items-center justify-center gap-3 py-4 text-slate-500">
        <span
          className="w-5 h-5 border-[2.5px] border-forest-600 border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
        <span className="text-sm font-medium">{message}</span>
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: cards }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-card"
            >
              <div className="h-44 skeleton-shimmer" />
              <div className="p-5 flex flex-col gap-3">
                <div className="h-4 w-1/3 rounded-md skeleton-shimmer" />
                <div className="h-5 w-4/5 rounded-md skeleton-shimmer" />
                <div className="h-9 w-full rounded-xl skeleton-shimmer mt-2" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EmptyState({
  title = 'Belum ada laporan sampah.',
  description = 'Laporan yang telah diverifikasi admin akan tampil di halaman ini.',
  showLogo = false,
  action,
}: {
  title?: string;
  description?: string;
  icon?: string;
  showLogo?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <section className="animate-fade-up bg-white border border-slate-200/90 rounded-3xl p-8 md:p-12 text-center flex flex-col items-center gap-4 shadow-soft">
      {showLogo ? (
        <Logo variant="full" size="sm" />
      ) : (
        <div className="w-16 h-16 rounded-2xl bg-forest-50 border border-forest-200/80 text-forest-600 flex items-center justify-center">
          <Inbox className="w-8 h-8" aria-hidden="true" />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display font-bold text-xl text-navy-900">{title}</h2>
        <p className="text-sm text-slate-500 max-w-md text-pretty leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}

export function ErrorState({
  message = 'Terjadi kesalahan. Silakan coba lagi.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <section
      role="alert"
      className="animate-fade-up bg-white border border-red-200 rounded-3xl p-8 text-center flex flex-col items-center gap-4 shadow-soft"
    >
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
        <AlertCircle className="w-7 h-7" aria-hidden="true" />
      </div>
      <p className="font-display font-semibold text-base text-navy-900 max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-semibold text-sm shadow-glow transition-all"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      )}
    </section>
  );
}
