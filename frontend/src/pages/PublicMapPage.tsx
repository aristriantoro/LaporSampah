import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { LeafletMap } from '../components/LeafletMap';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from '../hooks/useAuth';
import { useRegions } from '../hooks/useRegions';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PublicReport, ReportStatus } from '../types';

type MapStatusFilter = 'all' | ReportStatus;

export function PublicMapPage() {
  const { user } = useAuth();
  const { regions, loading: regionsLoading, error: regionsError, reload: reloadRegions } = useRegions();
  const [reports, setReports] = useState<PublicReport[]>([]);
  const [statusFilter, setStatusFilter] = useState<MapStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ items: PublicReport[] }>('/reports', {
        params: { forMap: 'true' },
      });
      setReports(res.data.items);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.kecamatan.toLowerCase().includes(q) ||
        r.locationName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [reports, statusFilter, searchQuery]);

  const filterOptions: Array<{ id: MapStatusFilter; label: string; count: number }> = useMemo(
    () => [
      { id: 'all', label: 'Semua', count: reports.length },
      {
        id: 'dilaporkan',
        label: 'Dilaporkan',
        count: reports.filter((r) => r.status === 'dilaporkan').length,
      },
      {
        id: 'diproses',
        label: 'Diproses',
        count: reports.filter((r) => r.status === 'diproses').length,
      },
      {
        id: 'selesai',
        label: 'Selesai',
        count: reports.filter((r) => r.status === 'selesai').length,
      },
    ],
    [reports]
  );

  return (
    <PublicLayout>
      <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-6 md:py-8 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-primary">
              Peta Interaktif
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface mt-0.5" data-design-text-token="headline-lg">
              Peta Sebaran Laporan Sampah
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
              Menampilkan titik laporan terverifikasi di dalam batas administratif Kota Bandar Lampung (koordinat digeneralisasi untuk privasi).
            </p>
          </div>
          <Link
            to={user ? '/report' : '/login?redirect=/report'}
            className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold shadow-sm hover:bg-primary-dark transition-colors shrink-0 self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>Laporkan Titik Baru</span>
          </Link>
        </div>

        {/* Search & Filter Toolbar */}
        {!loading && !error && reports.length > 0 && (
          <div className="bg-surface border border-outline-variant rounded-xl p-3.5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter status pada peta">
              {filterOptions.map((opt) => {
                const active = statusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-full font-label text-label-md font-semibold transition-colors ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-background text-on-surface-variant hover:bg-primary-container/50 hover:text-primary'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                        active ? 'bg-surface/20 text-on-primary' : 'bg-surface text-on-surface-variant'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <span
                className="material-symbols-outlined text-[19px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kecamatan atau deskripsi…"
                aria-label="Cari laporan pada peta"
                className="w-full h-[38px] pl-9 pr-3 rounded-md border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:bg-surface focus:border-primary focus:ring-[3px] focus:ring-primary/20 transition-all"
              />
            </div>
          </div>
        )}

        {regionsError && (
          <Banner variant="error">
            <div className="flex items-center justify-between gap-4">
              <span>{regionsError}</span>
              <button type="button" onClick={reloadRegions} className="underline font-semibold shrink-0">
                Coba Lagi
              </button>
            </div>
          </Banner>
        )}

        {(loading || regionsLoading) && <LoadingState cards={0} />}

        {!loading && error && <ErrorState message={error} onRetry={loadReports} />}

        {!loading && !error && (
          <>
            <LeafletMap
              mode="public"
              regions={regions}
              reports={filteredReports}
              heightClass="h-[62dvh] min-h-[420px] md:min-h-[580px]"
              ariaLabel="Peta interaktif laporan sampah terverifikasi di Kota Bandar Lampung"
            />

            {reports.length === 0 ? (
              <EmptyState
                title="Belum ada laporan sampah."
                description="Belum ada laporan yang terverifikasi untuk ditampilkan pada peta publik."
              />
            ) : filteredReports.length === 0 ? (
              <EmptyState
                icon="filter_alt_off"
                title="Tidak ada titik yang cocok."
                description="Coba ubah kata kunci pencarian atau pilih filter status lainnya."
              />
            ) : null}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
