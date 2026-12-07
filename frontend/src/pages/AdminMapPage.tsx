import { useCallback, useEffect, useState } from 'react';
import { LeafletMap } from '../components/LeafletMap';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useRegions } from '../hooks/useRegions';
import { AdminLayout } from '../layouts/AdminLayout';
import { api, extractApiError } from '../services/api';
import { AdminReport } from '../types';

export function AdminMapPage() {
  const { regions, loading: regionsLoading } = useRegions();
  const [reports, setReports] = useState<AdminReport[]>([]);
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

  return (
    <AdminLayout title="Peta Sebaran">
      <div className="flex flex-col gap-gutter-lg">
        <p className="font-body text-body-md text-on-surface-variant">
          Menampilkan seluruh laporan masuk di Kota Bandar Lampung (koordinat persis), baik yang sudah diverifikasi maupun yang menunggu verifikasi.
        </p>

        {(loading || regionsLoading) && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={loadAll} />}

        {!loading && !error && (
          <>
            <LeafletMap
              mode="admin"
              regions={regions}
              reports={reports}
              heightClass="h-[64dvh] min-h-[460px] md:min-h-[640px]"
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
