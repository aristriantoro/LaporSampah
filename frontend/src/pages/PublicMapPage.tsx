import { useCallback, useEffect, useState } from 'react';
import { Banner } from '../components/Banner';
import { LeafletMap } from '../components/LeafletMap';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useRegions } from '../hooks/useRegions';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PublicReport } from '../types';

export function PublicMapPage() {
  const { regions, loading: regionsLoading, error: regionsError, reload: reloadRegions } = useRegions();
  const [reports, setReports] = useState<PublicReport[]>([]);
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

  return (
    <PublicLayout>
      <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
              Peta Sebaran Laporan Sampah
            </h1>
            <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
              Menampilkan titik laporan terverifikasi di dalam batas administratif Kota Bandar Lampung (koordinat digeneralisasi untuk privasi).
            </p>
          </div>
        </div>

        {regionsError && (
          <Banner variant="error">
            <div className="flex items-center justify-between gap-gutter-md">
              <span>{regionsError}</span>
              <button
                type="button"
                onClick={reloadRegions}
                className="underline font-semibold shrink-0"
              >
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
              reports={reports}
              heightClass="h-[62dvh] min-h-[420px] md:min-h-[600px]"
              ariaLabel="Peta interaktif laporan sampah terverifikasi di Kota Bandar Lampung"
            />

            {reports.length === 0 && (
              <EmptyState
                title="Belum ada laporan sampah."
                description="Belum ada laporan yang terverifikasi untuk ditampilkan pada peta publik."
              />
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
