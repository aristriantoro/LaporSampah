import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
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

  const verifiedCount = reports.filter((r) => r.isVerified).length;
  const completedCount = reports.filter((r) => r.status === 'selesai').length;

  return (
    <PublicLayout>
      <div className="max-w-[1040px] mx-auto px-page-margin md:px-gutter-xl py-6 md:py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-primary">
              Dashboard Pelapor
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface mt-0.5" data-design-text-token="headline-lg">
              Laporan Saya
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1" data-design-text-token="body-md">
              Pantau laporan titik sampah yang Anda kirimkan beserta status verifikasi dan penanganannya.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold shadow-sm hover:bg-primary-dark transition-colors shrink-0 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>Laporkan Sampah</span>
          </Link>
        </div>

        {/* Summary Stats */}
        {!loading && !error && pagination.total > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up">
            <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-card flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  assignment
                </span>
              </div>
              <div>
                <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                  {pagination.total}
                </p>
                <p className="font-body text-label-md text-on-surface-variant">Total Laporan Anda</p>
              </div>
            </div>

            <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-card flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-md bg-primary-container/70 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  verified
                </span>
              </div>
              <div>
                <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                  {verifiedCount}
                </p>
                <p className="font-body text-label-md text-on-surface-variant">Terverifikasi (halaman ini)</p>
              </div>
            </div>

            <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-card flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-md bg-success-container text-success flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined icon-filled text-[22px]" aria-hidden="true">
                  check_circle
                </span>
              </div>
              <div>
                <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                  {completedCount}
                </p>
                <p className="font-body text-label-md text-on-surface-variant">Selesai (halaman ini)</p>
              </div>
            </div>
          </div>
        )}

        {loading && <LoadingState cards={3} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadMyReports(page)} />}
        {!loading && !error && reports.length === 0 && (
          <EmptyState
            icon="add_location_alt"
            title="Belum ada laporan sampah."
            description="Anda belum pernah mengirimkan laporan titik sampah. Mulai laporkan titik sampah di sekitar Anda."
            action={
              <Link
                to="/report"
                className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold hover:bg-primary-dark transition-colors"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  add_location_alt
                </span>
                <span>Buat Laporan Pertama</span>
              </Link>
            }
          />
        )}

        {!loading && !error && reports.length > 0 && (
          <div className="flex flex-col gap-4 animate-fade-up">
            {reports.map((report) => (
              <article
                key={report.id}
                className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-shadow flex flex-col sm:flex-row gap-4 items-start"
              >
                <Link
                  to={`/reports/${report.id}`}
                  className="w-full sm:w-32 aspect-[16/10] sm:aspect-square rounded-lg overflow-hidden bg-neutral-container shrink-0 block"
                >
                  <img
                    src={report.photoUrl}
                    alt={report.description}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="flex-1 min-w-0 w-full flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-body-md font-bold text-on-surface">
                        #{report.id}
                      </span>
                      <span className="text-outline-variant" aria-hidden="true">•</span>
                      <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                        {formatDateWIB(report.createdAt, true)}
                      </span>
                    </div>
                  </div>

                  <p className="font-body text-body-lg font-medium text-on-surface line-clamp-2">
                    {report.description}
                  </p>

                  <div className="flex items-center gap-1.5 font-body text-body-md text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                      location_on
                    </span>
                    <span>{report.kecamatan}, Kota Bandar Lampung</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={report.status} />
                      <VerificationBadge isVerified={report.isVerified} />
                    </div>
                    <Link
                      to={`/reports/${report.id}`}
                      className="inline-flex items-center justify-center gap-1 min-h-[40px] px-4 rounded-md border border-primary/40 bg-primary-container/40 text-primary font-label text-body-md font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <span>Lihat Detail</span>
                      <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Paginasi laporan saya"
                className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-outline-variant"
              >
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Halaman {pagination.page} dari {pagination.totalPages}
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
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
