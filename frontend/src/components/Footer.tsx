import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface mt-auto">
      <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-outline-variant">
          <div className="md:col-span-5 flex flex-col gap-3">
            <Logo size="md" subtitle="Temukan. Laporkan. Bersihkan." />
            <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty leading-relaxed">
              Platform pelaporan titik penumpukan sampah berbasis lokasi untuk membantu mewujudkan
              Kota Bandar Lampung yang bersih, sehat, dan tertata.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-2.5">
            <h3 className="font-label text-label-md uppercase tracking-wider text-on-surface">
              Navigasi
            </h3>
            <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-primary transition-colors">
                  Peta Sebaran
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-primary transition-colors">
                  Daftar Laporan
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-primary transition-colors">
                  Laporkan Sampah
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col gap-2.5">
            <h3 className="font-label text-label-md uppercase tracking-wider text-on-surface">
              Wilayah Layanan
            </h3>
            <div className="flex items-start gap-2 text-on-surface-variant font-body text-body-md">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">
                location_city
              </span>
              <span>Kota Bandar Lampung (20 Kecamatan, validasi batas resmi BIG)</span>
            </div>
            <div className="flex items-start gap-2 text-on-surface-variant font-body text-body-md">
              <span className="material-symbols-outlined text-[18px] text-success shrink-0 mt-0.5" aria-hidden="true">
                eco
              </span>
              <span>Bersama jaga kebersihan lingkungan kota kita.</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p
            className="font-body text-label-md text-on-surface-variant text-pretty"
            data-design-text-token="body-md"
          >
            Prototipe akademik. Bukan sistem resmi Pemerintah Kota Bandar Lampung atau Dinas Lingkungan Hidup.
          </p>
          <p
            className="font-label text-label-md text-on-surface-variant shrink-0"
            data-design-text-token="label-md"
          >
            &copy; {new Date().getFullYear()} LaporSampah
          </p>
        </div>
      </div>
    </footer>
  );
}
