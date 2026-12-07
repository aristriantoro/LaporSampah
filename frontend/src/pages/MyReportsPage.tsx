import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PaginationMeta, PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';

export function MyReportsPage() {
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

  const loadMyReports = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<{ items: PublicReport[]; pagination: PaginationMeta }>(
        '/me/reports',
        { params: { page: targetPage, limit: 12 } }
      );
      setReports(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMyReports(page);
  }, [page, loadMyReports]);

  return (
    <PublicLayout>
      <div className="max-w-[960px] mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
              Laporan Saya
            </h1>
            <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
              Daftar laporan titik sampah yang Anda kirimkan beserta status verifikasi dan penanganannya.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-gutter-sm h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-md font-semibold hover:bg-primary-dark shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>Laporkan Sampah</span>
          </Link>
        </div>

        {loading && <LoadingState cards={3} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadMyReports(page)} />}
        {!loading && !error && reports.length === 0 && (
          <EmptyState
            title="Belum ada laporan sampah."
            description="Anda belum pernah mengirimkan laporan titik sampah."
          />
        )}

        {!loading && !error && reports.length > 0 && (
          <div className="flex flex-col gap-gutter-md">
            {reports.map((report) => (
              <article
                key={report.id}
                className="bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-[0_2px_8px_rgba(18,38,58,0.04)] flex flex-col sm:flex-row gap-gutter-md items-start"
              >
                <img
                  src={report.photoUrl}
                  alt={report.description}
                  className="w-24 h-24 rounded-md object-cover bg-neutral-container shrink-0"
                />

                <div className="flex-1 min-w-0 flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-body-md font-semibold text-on-surface">
                        #{report.id}
                      </span>
                      <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                        {formatDateWIB(report.createdAt, true)}
                      </span>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-on-surface line-clamp-2">
                    {report.description}
                  </p>

                  <div className="flex items-center gap-gutter-xs font-body text-body-md text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                      location_on
                    </span>
                    <span>{report.kecamatan}, Kota Bandar Lampung</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <StatusBadge status={report.status} />
                      <VerificationBadge isVerified={report.isVerified} />
                    </div>
                    <Link
                      to={`/reports/${report.id}`}
                      className="inline-flex items-center justify-center min-h-[44px] px-gutter-md rounded-md border border-primary text-primary font-label text-body-md font-semibold hover:bg-primary-container"
                    >
                      Lihat Detail
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Paginasi laporan saya"
                className="flex items-center justify-center gap-gutter-md pt-gutter-md"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md border border-outline bg-surface text-on-surface font-label text-body-md font-semibold disabled:bg-neutral-container disabled:text-on-neutral-container"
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
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md border border-primary bg-surface text-primary font-label text-body-md font-semibold disabled:bg-neutral-container disabled:text-on-neutral-container"
                >
                  Berikutnya
                </button>
              </nav>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
