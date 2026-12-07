import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-page-margin py-16 text-center flex flex-col items-center gap-gutter-lg">
        <div className="w-20 h-20 rounded-full bg-neutral-container text-on-neutral-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
            wrong_location
          </span>
        </div>
        <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
          Halaman tidak ditemukan.
        </h1>
        <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
          Tautan yang Anda buka tidak tersedia atau Anda tidak memiliki akses ke laporan ini.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold hover:bg-primary-dark"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </PublicLayout>
  );
}
