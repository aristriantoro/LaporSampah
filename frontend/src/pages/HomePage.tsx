import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../layouts/PublicLayout';

export function HomePage() {
  const { user } = useAuth();
  const reportTarget = user ? '/report' : '/login?redirect=/report';

  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-primary to-primary-dark text-on-primary">
        <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-section md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-section items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start bg-surface/15 backdrop-blur-sm border border-surface/25 rounded-full px-gutter-md py-gutter-xs">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                location_city
              </span>
              <span className="font-label text-label-md" data-design-text-token="label-md">
                Wilayah Layanan: Kota Bandar Lampung
              </span>
            </div>

            <div className="flex items-center gap-gutter-md">
              <Logo size="md" showText={false} />
              <div>
                <p className="font-title text-title-lg" data-design-text-token="title-lg">
                  LaporSampah
                </p>
                <p className="font-body text-body-md text-on-primary/90" data-design-text-token="body-md">
                  Temukan. Laporkan. Bersihkan.
                </p>
              </div>
            </div>

            <h1
              className="font-headline text-headline-lg md:text-[36px] md:leading-[44px] font-bold text-balance"
              data-design-text-token="headline-lg"
            >
              Temukan Sampah? Laporkan Lokasinya.
            </h1>

            <p
              className="font-body text-body-lg text-on-primary/90 max-w-xl text-pretty"
              data-design-text-token="body-lg"
            >
              Bantu mencatat titik sampah di Kota Bandar Lampung melalui foto dan lokasi yang jelas.
            </p>

            <div className="flex flex-col sm:flex-row gap-gutter-md pt-gutter-xs">
              <Link
                to={reportTarget}
                data-component-id="button-primary"
                className="inline-flex items-center justify-center gap-gutter-sm h-[48px] px-gutter-xl rounded-md bg-surface text-primary font-label text-body-lg font-semibold shadow-sm hover:bg-primary-container transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-surface/60"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add_location_alt
                </span>
                <span>Laporkan Sampah</span>
              </Link>

              <Link
                to="/map"
                data-component-id="button-secondary"
                className="inline-flex items-center justify-center gap-gutter-sm h-[48px] px-gutter-xl rounded-md border border-surface/60 bg-transparent text-on-primary font-label text-body-lg font-semibold hover:bg-surface/10 transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-surface/60"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  map
                </span>
                <span>Lihat Peta</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-surface text-on-surface rounded-lg p-gutter-xl shadow-lg border border-outline-variant flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-md">
                <div className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                    verified_user
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                    Alur Pelaporan Jelas
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
                    Khusus 20 kecamatan di Kota Bandar Lampung
                  </p>
                </div>
              </div>

              <ol className="flex flex-col gap-gutter-md">
                {[
                  {
                    icon: 'photo_camera',
                    title: '1. Unggah Foto Lokasi',
                    desc: 'Ambil langsung dari kamera ponsel atau pilih dari galeri perangkat.',
                  },
                  {
                    icon: 'my_location',
                    title: '2. Tentukan Titik di Peta',
                    desc: 'Gunakan GPS atau pilih manual. Sistem memastikan titik berada di Bandar Lampung.',
                  },
                  {
                    icon: 'fact_check',
                    title: '3. Verifikasi & Pantau Status',
                    desc: 'Admin memverifikasi laporan sebelum tampil di peta publik dengan status Dilaporkan, Diproses, atau Selesai.',
                  },
                ].map((step) => (
                  <li key={step.title} className="flex items-start gap-gutter-md">
                    <span
                      className="material-symbols-outlined text-[22px] text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                    <div>
                      <p className="font-body text-body-md font-semibold text-on-surface">{step.title}</p>
                      <p className="font-body text-body-md text-on-surface-variant">{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-section">
        <div className="bg-surface border border-outline-variant rounded-lg p-gutter-xl shadow-[0_2px_8px_rgba(18,38,58,0.04)] flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-md">
            <div className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                location_city
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                Wilayah Layanan: Kota Bandar Lampung
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
                Validasi lokasi menggunakan batas administratif resmi dari Badan Informasi Geospasial (BIG) mencakup 20 kecamatan di Kota Bandar Lampung.
              </p>
            </div>
          </div>

          <Link
            to="/reports"
            className="inline-flex items-center justify-center gap-gutter-sm h-[44px] px-gutter-lg rounded-md border border-primary text-primary font-label text-body-md font-semibold hover:bg-primary-container transition-colors shrink-0"
          >
            <span>Lihat Daftar Laporan</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
