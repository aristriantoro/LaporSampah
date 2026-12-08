import { useCallback, useEffect, useMemo, useState } from 'react';
import { LeafletMap } from '../components/LeafletMap';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useRegions } from '../hooks/useRegions';
import { AdminLayout } from '../layouts/AdminLayout';
import { api, extractApiError } from '../services/api';
import { AdminReport, ReportStatus } from '../types';

type AdminMapFilter = 'all' | 'unverified' | ReportStatus;

export function AdminMapPage() {
  const { regions, loading: regionsLoading } = useRegions();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [filter, setFilter] = useState<AdminMapFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ items: AdminReport[] }>('/admin/reports', {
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
    void loadAll();
  }, [loadAll]);

  const filteredReports = useMemo(() => {
    if (filter === 'all') return reports;
    if (filter === 'unverified') return reports.filter((r) => !r.isVerified);
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  const filterChips: Array<{ id: AdminMapFilter; label: string; count: number }> = useMemo(
    () => [
      { id: 'all', label: 'Semua Titik', count: reports.length },
      {
        id: 'unverified',
        label: 'Belum Diverifikasi',
        count: reports.filter((r) => !r.isVerified).length,
      },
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
    <AdminLayout title="Peta Sebaran">
      <div className="flex flex-col gap-5">
        <p className="font-body text-body-md text-on-surface-variant">
          Menampilkan seluruh laporan masuk di Kota Bandar Lampung (koordinat persis), baik yang sudah diverifikasi maupun yang menunggu verifikasi.
        </p>

        {!loading && !error && reports.length > 0 && (
          <div className="bg-surface border border-outline-variant rounded-xl p-3.5 shadow-card flex flex-wrap items-center gap-1.5">
            {filterChips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-full font-label text-label-md font-semibold transition-colors ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-background text-on-surface-variant hover:bg-primary-container/50 hover:text-primary'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                      active ? 'bg-surface/20 text-on-primary' : 'bg-surface text-on-surface-variant'
                    }`}
                  >
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {(loading || regionsLoading) && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={loadAll} />}

        {!loading && !error && (
          <>
            <LeafletMap
              mode="admin"
              regions={regions}
              reports={filteredReports}
              heightClass="h-[64dvh] min-h-[460px] md:min-h-[620px]"
              ariaLabel="Peta sebaran seluruh laporan admin di Kota Bandar Lampung"
            />
            {reports.length === 0 && (
              <EmptyState
                title="Belum ada laporan sampah."
                description="Belum ada laporan masuk dari warga."
              />
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
