import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-page-margin py-20 text-center flex flex-col items-center gap-5 animate-fade-up">
        <div className="w-20 h-20 rounded-full bg-primary-container text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
            wrong_location
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
            Halaman tidak ditemukan.
          </h1>
          <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
            Tautan yang Anda buka tidak tersedia atau Anda tidak memiliki akses ke laporan ini.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold shadow-sm hover:bg-primary-dark transition-colors"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            home
          </span>
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </PublicLayout>
  );
}
