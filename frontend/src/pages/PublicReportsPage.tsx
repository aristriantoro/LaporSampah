import { useCallback, useEffect, useState } from 'react';
import { ReportCard } from '../components/ReportCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PaginationMeta, PublicReport } from '../types';

export function PublicReportsPage() {
  const [reports, setReports] = useState<PublicReport[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ items: PublicReport[]; pagination: PaginationMeta }>('/reports', {
        params: { page: targetPage, limit: 12 },
      });
      setReports(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports(page);
  }, [page, loadReports]);

  return (
    <PublicLayout>
      <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
            Daftar Laporan Terverifikasi
          </h1>
          <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
            Laporan titik sampah di Kota Bandar Lampung yang telah diperiksa oleh admin.
          </p>
        </div>

        {loading && <LoadingState cards={6} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadReports(page)} />}
        {!loading && !error && reports.length === 0 && <EmptyState />}

        {!loading && !error && reports.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {reports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Paginasi daftar laporan"
                className="flex items-center justify-center gap-gutter-md pt-gutter-md"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md border border-outline bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background disabled:bg-neutral-container disabled:text-on-neutral-container disabled:border-outline-variant disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </button>
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md border border-primary bg-surface text-primary font-label text-body-md font-semibold hover:bg-primary-container disabled:bg-neutral-container disabled:text-on-neutral-container disabled:border-outline-variant disabled:cursor-not-allowed"
                >
                  Berikutnya
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
