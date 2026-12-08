import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LeafletMap } from '../components/LeafletMap';
import { LoginModal } from '../components/modals/LoginModal';
import { ReportModal } from '../components/modals/ReportModal';
import { ReportCard } from '../components/ReportCard';
import { EmptyState, LoadingState } from '../components/StateViews';
import { useAuth } from '../hooks/useAuth';
import { useRegions } from '../hooks/useRegions';
import { PublicLayout } from '../layouts/PublicLayout';
import { api } from '../services/api';
import { PublicReport, ReportStatus } from '../types';

type StatusFilter = 'all' | ReportStatus;

export function HomePage() {
  const { user } = useAuth();
  const { regions } = useRegions();

  const [reports, setReports] = useState<PublicReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const [heroMapFilter, setHeroMapFilter] = useState<StatusFilter>('all');
  const [listFilter, setListFilter] = useState<StatusFilter>('all');

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [pendingReportAfterLogin, setPendingReportAfterLogin] = useState(false);

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const res = await api.get<{ items: PublicReport[] }>('/reports', {
        params: { forMap: 'true' },
      });
      setReports(res.data.items || []);
    } catch {
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const stats = useMemo(
    () => ({
      total: reports.length,
      diproses: reports.filter((r) => r.status === 'diproses').length,
      selesai: reports.filter((r) => r.status === 'selesai').length,
    }),
    [reports]
  );

  const filteredHeroReports = useMemo(
    () =>
      heroMapFilter === 'all' ? reports : reports.filter((r) => r.status === heroMapFilter),
    [reports, heroMapFilter]
  );

  const filteredListReports = useMemo(() => {
    const base = listFilter === 'all' ? reports : reports.filter((r) => r.status === listFilter);
    return base.slice(0, 6);
  }, [reports, listFilter]);

  const handleOpenReport = () => {
    if (!user) {
      setPendingReportAfterLogin(true);
      setLoginModalOpen(true);
      return;
    }
    setReportModalOpen(true);
  };

  const handleOpenLogin = () => {
    setPendingReportAfterLogin(false);
    setLoginModalOpen(true);
  };

  const scrollToReportsWithFilter = (status: StatusFilter) => {
    setListFilter(status);
    document.getElementById('daftar-laporan')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PublicLayout onOpenReportModal={handleOpenReport} onOpenLoginModal={handleOpenLogin}>
      {/* ==================== HERO SECTION ==================== */}
      <section id="beranda" className="relative pt-10 pb-16 lg:pt-16 lg:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-br from-forest-50 via-emerald-50/70 to-[#F8FAFC] bg-grid-pattern"
        />
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 -translate-y-12 translate-x-1/4 w-[480px] h-[480px] bg-fresh-400/15 rounded-full blur-3xl pointer-events-none z-0"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[380px] h-[380px] bg-forest-600/10 rounded-full blur-3xl pointer-events-none z-0"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Kolom Kiri */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-forest-200 text-forest-800 text-xs sm:text-sm font-semibold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-forest-600 animate-pulse" aria-hidden="true" />
                <span>Kota Bandar Lampung • 20 Kecamatan</span>
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[52px] text-navy-900 leading-[1.14] tracking-tight">
                Bersama Wujudkan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-forest-800 to-forest-600">
                  Bandar Lampung
                </span>{' '}
                yang{' '}
                <span className="relative inline-block text-forest-600">
                  Bersih.
                  <svg
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 w-full h-3 text-fresh-400/80"
                    viewBox="0 0 200 12"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 10C50 2 150 2 198 10"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-slate-700 text-base sm:text-lg leading-relaxed max-w-xl font-medium">
                <strong className="text-navy-900 font-bold">
                  Laporkan • Bersihkan • Kota Lebih Sehat.
                </strong>{' '}
                LaporSampah memudahkan warga melaporkan titik penumpukan sampah dengan foto dan
                koordinat akurat, memantau peta sebaran, serta mengawal penanganannya secara
                transparan.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={handleOpenReport}
                  className="min-h-[52px] px-7 py-3.5 rounded-2xl bg-forest-600 hover:bg-forest-700 active:scale-[0.99] text-white font-bold text-base shadow-glow transition-all flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/50"
                >
                  <Camera className="w-5 h-5" aria-hidden="true" />
                  <span>Laporkan Sampah</span>
                </button>
                <Link
                  to="/map"
                  className="min-h-[52px] px-7 py-3.5 rounded-2xl bg-white/90 hover:bg-white backdrop-blur-md text-forest-800 border-2 border-forest-200 hover:border-forest-400 font-bold text-base shadow-xs transition-all flex items-center justify-center gap-2.5"
                >
                  <MapPin className="w-5 h-5 text-forest-600" aria-hidden="true" />
                  <span>Lihat Peta Sampah</span>
                </Link>
              </div>

              {/* 3 Kartu Statistik Real-Time dari Data Asli */}
              <div className="pt-4 border-t border-slate-200/80">
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToReportsWithFilter('all')}
                    className="text-left p-3.5 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/80 hover:border-navy-800/30 shadow-xs transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900 group-hover:text-forest-700 transition-colors tabular-nums">
                        {loadingReports ? '–' : stats.total}
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-navy-900" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-snug">
                      Laporan Terverifikasi
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToReportsWithFilter('diproses')}
                    className="text-left p-3.5 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/80 hover:border-sky-400 shadow-xs transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display font-extrabold text-2xl sm:text-3xl text-sky-600 tabular-nums">
                        {loadingReports ? '–' : stats.diproses}
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-snug">
                      Sedang Diproses
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToReportsWithFilter('selesai')}
                    className="text-left p-3.5 rounded-2xl bg-white/90 hover:bg-white border border-slate-200/80 hover:border-forest-500 shadow-xs transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display font-extrabold text-2xl sm:text-3xl text-forest-600 tabular-nums">
                        {loadingReports ? '–' : stats.selesai}
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-forest-500" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-snug">
                      Telah Dibersihkan
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Peta Pemantauan Kota Bersih (Leaflet Asli) */}
            <div id="peta-sebaran" className="lg:col-span-6 scroll-mt-24 animate-fade-up">
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-6 shadow-soft border border-slate-200/90 relative">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-forest-100 border border-forest-200 flex items-center justify-center text-forest-700 shrink-0">
                      <Leaf className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-base sm:text-lg text-navy-900 leading-tight">
                        Pemantauan Kota Bersih
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Validasi spasial batas Kota Bandar Lampung
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-50 border border-forest-200 text-forest-700 text-xs font-bold shrink-0">
                    <span className="w-2 h-2 rounded-full bg-forest-500 animate-pulse" aria-hidden="true" />
                    Aktif
                  </span>
                </div>

                <div className="relative w-full rounded-2xl bg-[#F4F9F5] border border-forest-200/80 overflow-hidden">
                  <LeafletMap
                    mode="public"
                    reports={filteredHeroReports}
                    regions={regions}
                    heightClass="h-[300px] sm:h-[340px]"
                    ariaLabel="Peta sebaran titik sampah Kota Bandar Lampung"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5 mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroMapFilter((prev) => (prev === 'dilaporkan' ? 'all' : 'dilaporkan'))
                    }
                    className={`flex items-center justify-center gap-2 min-h-[42px] py-2 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
                      heroMapFilter === 'dilaporkan'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        heroMapFilter === 'dilaporkan' ? 'bg-white' : 'bg-amber-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Dilaporkan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroMapFilter((prev) => (prev === 'diproses' ? 'all' : 'diproses'))
                    }
                    className={`flex items-center justify-center gap-2 min-h-[42px] py-2 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
                      heroMapFilter === 'diproses'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        heroMapFilter === 'diproses' ? 'bg-white' : 'bg-sky-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Diproses</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroMapFilter((prev) => (prev === 'selesai' ? 'all' : 'selesai'))
                    }
                    className={`flex items-center justify-center gap-2 min-h-[42px] py-2 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
                      heroMapFilter === 'selesai'
                        ? 'bg-forest-600 text-white border-forest-600'
                        : 'bg-forest-50 hover:bg-forest-100 border-forest-200 text-forest-800'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        heroMapFilter === 'selesai' ? 'bg-white' : 'bg-forest-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>Selesai</span>
                  </button>
                </div>

                {heroMapFilter !== 'all' && (
                  <div className="mt-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setHeroMapFilter('all');
                      }}
                      className="text-xs font-semibold text-forest-700 hover:underline"
                    >
                      Tampilkan Semua Titik di Peta
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CARA KERJA ==================== */}
      <section className="py-16 lg:py-24 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-forest-600 bg-forest-50 px-3 py-1.5 rounded-lg border border-forest-200/70">
                Cara Kerja
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 mt-3 tracking-tight">
                Tiga Langkah Mudah Melapor
              </h2>
            </div>
            <p className="text-slate-500 text-sm sm:text-base max-w-md leading-relaxed">
              Setiap laporan melalui validasi spasial wilayah Kota Bandar Lampung dan verifikasi
              admin agar informasi publik tetap akurat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <article className="group bg-[#F8FAFC] hover:bg-white rounded-3xl p-7 border border-slate-200/80 hover:border-forest-300 shadow-xs hover:shadow-soft transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-700 group-hover:bg-forest-600 group-hover:text-white flex items-center justify-center transition-colors duration-300 shadow-xs">
                  <Camera className="w-7 h-7" aria-hidden="true" />
                </div>
                <span className="font-display font-extrabold text-3xl text-slate-200 group-hover:text-forest-200 transition-colors">
                  01
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-navy-900 mb-2.5">
                Unggah Foto Lokasi
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Ambil foto titik penumpukan sampah secara langsung menggunakan kamera HP Anda atau
                pilih dari galeri sebagai bukti visual lapangan.
              </p>
            </article>

            <article className="group bg-[#F8FAFC] hover:bg-white rounded-3xl p-7 border border-slate-200/80 hover:border-amber-300 shadow-xs hover:shadow-soft transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 group-hover:bg-amber-500 group-hover:text-white flex items-center justify-center transition-colors duration-300 shadow-xs">
                  <MapPin className="w-7 h-7" aria-hidden="true" />
                </div>
                <span className="font-display font-extrabold text-3xl text-slate-200 group-hover:text-amber-200 transition-colors">
                  02
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-navy-900 mb-2.5">
                Tentukan Titik di Peta
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Gunakan GPS otomatis atau tandai lokasi akurat pada peta 20 kecamatan di Kota
                Bandar Lampung beserta patokan alamat terdekat.
              </p>
            </article>

            <article className="group bg-[#F8FAFC] hover:bg-white rounded-3xl p-7 border border-slate-200/80 hover:border-sky-300 shadow-xs hover:shadow-soft transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 group-hover:bg-sky-600 group-hover:text-white flex items-center justify-center transition-colors duration-300 shadow-xs">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <span className="font-display font-extrabold text-3xl text-slate-200 group-hover:text-sky-200 transition-colors">
                  03
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-navy-900 mb-2.5">
                Verifikasi dan Pantau Status
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Admin memverifikasi laporan dan memperbarui progres penanganan dari Dilaporkan,
                Diproses, hingga Selesai secara transparan.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ==================== DAFTAR LAPORAN TERBARU ==================== */}
      <section id="daftar-laporan" className="py-16 lg:py-24 bg-[#F8FAFC] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
            <div>
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-forest-700 bg-forest-100 px-3 py-1.5 rounded-lg">
                Transparansi Publik
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-navy-900 mt-3 tracking-tight">
                Laporan Terbaru Warga
              </h2>
              <p className="text-slate-500 text-sm sm:text-base mt-1">
                Pantau langsung titik laporan sampah terverifikasi dan status penanganannya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs self-start lg:self-auto">
              {(
                [
                  { id: 'all', label: 'Semua', dot: null },
                  { id: 'dilaporkan', label: 'Dilaporkan', dot: 'bg-amber-500' },
                  { id: 'diproses', label: 'Diproses', dot: 'bg-sky-500' },
                  { id: 'selesai', label: 'Selesai', dot: 'bg-forest-600' },
                ] as { id: StatusFilter; label: string; dot: string | null }[]
              ).map((tab) => {
                const active = listFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setListFilter(tab.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
                      active
                        ? 'font-bold bg-navy-900 text-white shadow-xs'
                        : 'font-semibold text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.dot && (
                      <span
                        className={`w-2 h-2 rounded-full ${active ? 'bg-white' : tab.dot}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loadingReports ? (
            <LoadingState message="Memuat laporan terbaru…" cards={3} />
          ) : filteredListReports.length === 0 ? (
            <EmptyState
              showLogo
              title={
                reports.length === 0
                  ? 'Belum ada laporan sampah.'
                  : 'Belum ada laporan pada status ini.'
              }
              description={
                reports.length === 0
                  ? 'Jadilah warga pertama yang melaporkan titik penumpukan sampah di Kota Bandar Lampung.'
                  : 'Coba pilih filter status lain atau lihat seluruh laporan.'
              }
              action={
                reports.length === 0 ? (
                  <button
                    type="button"
                    onClick={handleOpenReport}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-semibold text-sm shadow-glow transition-all"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>Buat Laporan Pertama</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setListFilter('all')}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-navy-900 text-white font-semibold text-sm"
                  >
                    Tampilkan Semua Laporan
                  </button>
                )
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListReports.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  to="/reports"
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 py-3 rounded-2xl bg-white hover:bg-slate-50 text-navy-900 border border-slate-200 font-bold text-sm shadow-xs transition-all"
                >
                  <span>Lihat Semua Daftar Laporan</span>
                  <ArrowRight className="w-4 h-4 text-forest-600" aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ==================== SECTION EDUKASI ==================== */}
      <section id="edukasi" className="py-16 lg:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-forest-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-soft">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-fresh-400 text-xs font-bold uppercase tracking-wider">
                  <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                  Edukasi Lingkungan
                </span>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                  Jaga Kebersihan Mulai dari Lingkungan Sekitar
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  Pilah sampah organik dan anorganik dari rumah, hindari membuang sampah ke
                  drainase, dan laporkan titik timbulan sampah liar agar segera tertangani.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-4 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/15">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-fresh-500/20 text-fresh-400 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Waktu Buang Sampah</h3>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Buang sampah pada tempat dan jadwal pengangkutan agar tidak menumpuk di bahu
                      jalan.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-fresh-500/20 text-fresh-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Validasi Wilayah Resmi BIG</h3>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Setiap titik diverifikasi berada dalam batas administratif 20 kecamatan Kota
                      Bandar Lampung.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== BANNER CTA ==================== */}
      <section className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-r from-navy-950 via-navy-900 to-forest-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-fresh-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Partisipasi Warga Bandar Lampung
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight">
            Melihat Tumpukan Sampah di Sekitar Anda?
          </h2>
          <p className="text-slate-200 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Jangan biarkan sampah menumpuk dan mencemari lingkungan. Ambil foto sekarang, tandai
            lokasinya di peta, dan pantau penanganannya.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleOpenReport}
              className="w-full sm:w-auto min-h-[52px] px-8 py-4 rounded-2xl bg-forest-500 hover:bg-forest-600 text-white font-bold text-base shadow-glow transition-all flex items-center justify-center gap-2.5"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              <span>Kirim Laporan Foto Sekarang</span>
            </button>
            <Link
              to="/reports"
              className="w-full sm:w-auto min-h-[52px] px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/25 font-bold text-base transition-all flex items-center justify-center"
            >
              Pantau Progres Laporan
            </Link>
          </div>
        </div>
      </section>

      <LoginModal
        open={loginModalOpen}
        onClose={() => {
          setLoginModalOpen(false);
          setPendingReportAfterLogin(false);
        }}
        notice={
          pendingReportAfterLogin
            ? 'Silakan masuk terlebih dahulu untuk mengirim laporan titik sampah.'
            : undefined
        }
        onSuccess={() => {
          if (pendingReportAfterLogin) {
            setPendingReportAfterLogin(false);
            setReportModalOpen(true);
          }
        }}
      />

      <ReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmitted={() => {
          loadReports();
        }}
      />
    </PublicLayout>
  );
}
