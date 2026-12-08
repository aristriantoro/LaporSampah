import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReportCard } from '../components/ReportCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PaginationMeta, PublicReport } from '../types';

export function PublicReportsPage() {
  const { user } = useAuth();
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
      <div className="max-w-[1280px] mx-auto px-page-margin md:px-gutter-xl py-6 md:py-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-primary">
              Transparansi Publik
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface mt-0.5" data-design-text-token="headline-lg">
              Daftar Laporan Terverifikasi
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
              Laporan titik sampah di Kota Bandar Lampung yang telah diperiksa oleh admin.
              {!loading && !error && pagination.total > 0 && (
                <span className="ml-1 font-semibold text-on-surface">
                  ({pagination.total} laporan)
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/map"
              className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                map
              </span>
              <span>Lihat Peta</span>
            </Link>
            <Link
              to={user ? '/report' : '/login?redirect=/report'}
              className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold shadow-sm hover:bg-primary-dark transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_location_alt
              </span>
              <span>Laporkan</span>
            </Link>
          </div>
        </div>

        {loading && <LoadingState cards={6} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadReports(page)} />}
        {!loading && !error && reports.length === 0 && <EmptyState />}

        {!loading && !error && reports.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
              {reports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Paginasi daftar laporan"
                className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-outline-variant"
              >
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} total laporan)
                </span>
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="secondary"
                    size="md"
                    icon="chevron_left"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Sebelumnya
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    iconRight="chevron_right"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  >
                    Berikutnya
                  </Button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
