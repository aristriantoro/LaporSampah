import { Link } from 'react-router-dom';
import { Leaf, MapPin } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 pt-14 pb-8 border-t border-navy-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-navy-800/80">
          <div className="lg:col-span-5 space-y-4">
            <Logo
              variant="icon"
              size="md"
              invert
              subtitle="Laporkan • Bersihkan • Kota Lebih Sehat"
            />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Platform partisipasi publik berbasis geospasial untuk melaporkan titik penumpukan
              sampah dan mewujudkan Kota Bandar Lampung yang bersih, sehat, dan tertata.
            </p>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-fresh-400 transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-fresh-400 transition-colors">
                  Peta Sebaran Sampah
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-fresh-400 transition-colors">
                  Daftar Laporan Warga
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-fresh-400 transition-colors">
                  Laporkan Sampah
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider">
              Wilayah Layanan
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-fresh-400 shrink-0 mt-1" aria-hidden="true" />
                <span>Kota Bandar Lampung (20 Kecamatan, validasi batas resmi BIG)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="w-4 h-4 text-fresh-400 shrink-0 mt-1" aria-hidden="true" />
                <span>Bersama jaga kebersihan lingkungan kota kita.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center sm:text-left">
          <p>
            Prototipe akademik. Bukan sistem resmi Pemerintah Kota Bandar Lampung atau Dinas Lingkungan Hidup.
          </p>
          <p className="text-slate-500 shrink-0">
            &copy; {new Date().getFullYear()} LaporSampah Kota Bandar Lampung
          </p>
        </div>
      </div>
    </footer>
  );
}
