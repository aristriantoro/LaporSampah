import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../layouts/PublicLayout';
import { api } from '../services/api';
import { PublicReport } from '../types';

interface PublicStats {
  total: number;
  diproses: number;
  selesai: number;
}

export function HomePage() {
  const { user } = useAuth();
  const reportTarget = user ? '/report' : '/login?redirect=/report';
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<{ items: PublicReport[] }>('/reports', { params: { forMap: 'true' } })
      .then((res) => {
        if (!active) return;
        const items = res.data.items || [];
        setStats({
          total: items.length,
          diproses: items.filter((r) => r.status === 'diproses').length,
          selesai: items.filter((r) => r.status === 'selesai').length,
        });
      })
      .catch(() => {
        // Statistik opsional: biarkan null jika API tidak tersedia
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-surface border-b border-outline-variant">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(21,101,192,0.09),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(46,125,50,0.06),_transparent_50%)]"
        />

        <div className="relative max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-12 md:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5 animate-fade-up">
            <div className="inline-flex items-center gap-2 self-start bg-primary-container/80 text-on-primary-container border border-primary/15 rounded-full px-3.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true" />
              <span className="font-label text-label-md font-semibold" data-design-text-token="label-md">
                Kota Bandar Lampung • 20 Kecamatan
              </span>
            </div>

            <h1
              className="font-headline text-[32px] leading-[40px] sm:text-[40px] sm:leading-[48px] lg:text-[46px] lg:leading-[54px] font-bold text-on-surface tracking-tight text-balance"
              data-design-text-token="headline-lg"
            >
              Bersama Wujudkan{' '}
              <span className="text-primary">Bandar Lampung</span> yang Bersih.
            </h1>

            <p
              className="font-body text-body-lg text-on-surface-variant max-w-xl text-pretty leading-relaxed"
              data-design-text-token="body-lg"
            >
              Temukan. Laporkan. Bersihkan. LaporSampah memudahkan warga melaporkan titik
              penumpukan sampah dengan foto dan koordinat akurat, memantau peta sebaran, serta
              mengawal proses penanganannya secara transparan.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to={reportTarget}
                data-component-id="button-primary"
                className="inline-flex items-center justify-center gap-2 h-[48px] px-6 rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold shadow-sm hover:bg-primary-dark active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add_location_alt
                </span>
                <span>Laporkan Sampah</span>
              </Link>

              <Link
                to="/map"
                data-component-id="button-secondary"
                className="inline-flex items-center justify-center gap-2 h-[48px] px-6 rounded-md border border-outline-variant bg-surface text-primary font-label text-body-lg font-semibold hover:bg-primary-container/60 hover:border-primary/40 active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  map
                </span>
                <span>Lihat Peta Sampah</span>
              </Link>
            </div>

            {stats && (
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 mt-2 border-t border-outline-variant max-w-lg">
                <div>
                  <p className="font-headline text-[24px] sm:text-[28px] font-bold text-on-surface tabular-nums">
                    {stats.total}
                  </p>
                  <p className="font-body text-label-md text-on-surface-variant">
                    Laporan Terverifikasi
                  </p>
                </div>
                <div>
                  <p className="font-headline text-[24px] sm:text-[28px] font-bold text-primary tabular-nums">
                    {stats.diproses}
                  </p>
                  <p className="font-body text-label-md text-on-surface-variant">
                    Sedang Diproses
                  </p>
                </div>
                <div>
                  <p className="font-headline text-[24px] sm:text-[28px] font-bold text-success tabular-nums">
                    {stats.selesai}
                  </p>
                  <p className="font-body text-label-md text-on-surface-variant">
                    Telah Dibersihkan
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Smart-city / environmental cleanliness visual card */}
          <div className="lg:col-span-5 animate-fade-up">
            <div className="relative bg-background border border-outline-variant rounded-xl p-6 shadow-card">
              <div className="bg-surface border border-outline-variant rounded-lg p-5 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-md bg-success-container text-success flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                        eco
                      </span>
                    </div>
                    <div>
                      <p className="font-title text-body-lg font-semibold text-on-surface">
                        Pemantauan Kota Bersih
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        Validasi spasial batas Bandar Lampung
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-[11px] font-semibold">
                    Aktif
                  </span>
                </div>

                {/* Clean vector-style smart-city map preview graphic */}
                <div className="relative rounded-md bg-gradient-to-br from-primary-container/70 via-background to-success-container/60 border border-outline-variant p-4 overflow-hidden">
                  <svg
                    viewBox="0 0 360 170"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Ilustrasi peta digital pemantauan titik sampah Kota Bandar Lampung"
                  >
                    <defs>
                      <pattern id="grid-city" width="24" height="24" patternUnits="userSpaceOnUse">
                        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#DBE4EE" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="360" height="170" rx="8" fill="#FFFFFF" />
                    <rect width="360" height="170" rx="8" fill="url(#grid-city)" />
                    <path
                      d="M45 125 C75 70, 125 45, 195 40 C255 36, 305 68, 315 110 C295 142, 225 148, 155 142 C95 138, 60 135, 45 125 Z"
                      fill="#DCEBFA"
                      fillOpacity="0.6"
                      stroke="#1565C0"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    <g transform="translate(115, 78)">
                      <circle r="14" fill="#FFE8CC" />
                      <circle r="6" fill="#EF6C00" />
                    </g>
                    <g transform="translate(195, 68)">
                      <circle r="14" fill="#DCEBFA" />
                      <circle r="6" fill="#1565C0" />
                    </g>
                    <g transform="translate(248, 102)">
                      <circle r="14" fill="#DDF2DE" />
                      <circle r="6" fill="#2E7D32" />
                    </g>
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-md bg-warning-container/60 px-2 py-2">
                    <p className="font-label text-[11px] font-semibold text-on-warning-container">
                      Dilaporkan
                    </p>
                  </div>
                  <div className="rounded-md bg-primary-container/70 px-2 py-2">
                    <p className="font-label text-[11px] font-semibold text-on-primary-container">
                      Diproses
                    </p>
                  </div>
                  <div className="rounded-md bg-success-container/70 px-2 py-2">
                    <p className="font-label text-[11px] font-semibold text-on-success-container">
                      Selesai
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja Aplikasi */}
      <section className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-primary">
              Cara Kerja
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface mt-1" data-design-text-token="headline-lg">
              Tiga Langkah Mudah Melapor
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Setiap laporan melalui validasi lokasi wilayah Bandar Lampung dan verifikasi admin agar informasi publik tetap akurat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              icon: 'photo_camera',
              color: 'bg-primary-container text-primary',
              title: 'Unggah Foto Lokasi',
              desc: 'Ambil foto titik penumpukan sampah langsung dari kamera atau pilih dari galeri perangkat Anda.',
            },
            {
              step: '02',
              icon: 'my_location',
              color: 'bg-warning-container text-orange-accent',
              title: 'Tentukan Titik di Peta',
              desc: 'Gunakan GPS otomatis atau tandai lokasi di peta. Sistem memastikan titik berada dalam 20 kecamatan Bandar Lampung.',
            },
            {
              step: '03',
              icon: 'fact_check',
              color: 'bg-success-container text-success',
              title: 'Verifikasi & Pantau Status',
              desc: 'Admin memverifikasi laporan dan memperbarui status penanganan dari Dilaporkan, Diproses, hingga Selesai.',
            },
          ].map((item) => (
            <article
              key={item.step}
              className="bg-surface border border-outline-variant rounded-lg p-6 shadow-card hover:shadow-card-hover transition-shadow flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-md ${item.color} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <span className="font-mono text-title-lg font-bold text-outline-variant">
                  {item.step}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-title text-title-lg text-on-surface">{item.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Ajakan Partisipasi */}
      <section className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl pb-12 md:pb-16">
        <div className="bg-gradient-to-br from-primary to-primary-dark text-on-primary rounded-xl p-6 sm:p-8 md:p-10 shadow-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-md bg-surface/15 border border-surface/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                volunteer_activism
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-lg md:text-[24px] md:leading-[32px] font-bold">
                Partisipasi Anda Menjaga Kebersihan Kota
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-on-primary/90 mt-1.5 text-pretty">
                Satu laporan membantu pemetaan titik sampah liar di Kota Bandar Lampung dengan batas resmi Badan Informasi Geospasial (BIG).
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <Link
              to={reportTarget}
              className="inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-md bg-surface text-primary font-label text-body-md font-semibold hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                add_location_alt
              </span>
              <span>Laporkan Sekarang</span>
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center justify-center gap-2 h-[46px] px-5 rounded-md border border-surface/50 text-on-primary font-label text-body-md font-semibold hover:bg-surface/10 transition-colors"
            >
              <span>Lihat Daftar Laporan</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
