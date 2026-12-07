import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { AdminLayout } from '../layouts/AdminLayout';
import { api, extractApiError } from '../services/api';
import { AdminReport, AdminReportCounts, PaginationMeta } from '../types';
import { formatDateWIB } from '../utils/format';

type FilterMode = 'all' | 'dilaporkan' | 'diproses' | 'selesai' | 'unverified';

export function AdminReportsPage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [page, setPage] = useState(1);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [counts, setCounts] = useState<AdminReportCounts>({
    all: 0,
    dilaporkan: 0,
    diproses: 0,
    selesai: 0,
    unverified: 0,
  });
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async (activeFilter: FilterMode, targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = { page: targetPage, limit: 12 };
      if (activeFilter === 'unverified') {
        params.verification = 'pending';
      } else if (activeFilter !== 'all') {
        params.status = activeFilter;
      }

      const res = await api.get<{
        items: AdminReport[];
        counts: AdminReportCounts;
        pagination: PaginationMeta;
      }>('/admin/reports', { params });

      setReports(res.data.items);
      setCounts(res.data.counts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports(filter, page);
  }, [filter, page, loadReports]);

  const handleSelectFilter = (next: FilterMode) => {
    setFilter(next);
    setPage(1);
  };

  const filterChips: Array<{ id: FilterMode; label: string; count: number }> = [
    { id: 'all', label: 'Semua', count: counts.all },
    { id: 'dilaporkan', label: 'Dilaporkan', count: counts.dilaporkan },
    { id: 'diproses', label: 'Diproses', count: counts.diproses },
    { id: 'selesai', label: 'Selesai', count: counts.selesai },
    { id: 'unverified', label: 'Belum diverifikasi', count: counts.unverified },
  ];

  return (
    <AdminLayout title="Laporan Masuk">
      <div className="flex flex-col gap-gutter-lg">
        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Filter status laporan">
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleSelectFilter(chip.id)}
                className={`inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-full font-label text-body-md font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : chip.id === 'unverified'
                    ? 'bg-neutral-container text-on-neutral-container hover:bg-outline-variant'
                    : 'bg-surface border border-outline-variant text-on-surface hover:bg-background'
                }`}
              >
                {chip.label} ({chip.count})
              </button>
            );
          })}
        </div>

        {loading && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadReports(filter, page)} />}
        {!loading && !error && reports.length === 0 && (
          <EmptyState
            title="Belum ada laporan sampah."
            description="Tidak ada laporan yang cocok dengan filter yang dipilih."
          />
        )}

        {!loading && !error && reports.length > 0 && (
          <>
            {/* Tabel Desktop */}
            <div className="hidden md:block bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-[0_2px_8px_rgba(18,38,58,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-background border-b border-outline-variant">
                    <tr>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Nomor
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Foto
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Pelapor
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Kecamatan
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Tanggal
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Verifikasi
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant">
                        Status
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-background/60">
                        <td className="py-gutter-md px-gutter-md font-mono text-body-md font-semibold text-on-surface">
                          #{report.id}
                        </td>
                        <td className="py-gutter-md px-gutter-md">
                          <img
                            src={report.photoUrl}
                            alt={report.description}
                            className="w-16 h-10 object-cover rounded-sm bg-neutral-container"
                          />
                        </td>
                        <td className="py-gutter-md px-gutter-md">
                          <p className="font-body text-body-md font-medium text-on-surface">
                            {report.reporter.name}
                          </p>
                          <p className="font-body text-label-md text-on-surface-variant">
                            {report.reporter.email}
                          </p>
                        </td>
                        <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                          {report.kecamatan}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDateWIB(report.createdAt, true)}
                        </td>
                        <td className="py-gutter-md px-gutter-md">
                          <VerificationBadge isVerified={report.isVerified} compact />
                        </td>
                        <td className="py-gutter-md px-gutter-md">
                          <StatusBadge status={report.status} compact />
                        </td>
                        <td className="py-gutter-md px-gutter-md text-right">
                          <Link
                            to={`/admin/reports/${report.id}`}
                            className="inline-flex items-center justify-center h-[44px] px-gutter-md rounded-md border border-primary bg-surface text-primary font-label text-body-md font-semibold hover:bg-primary-container"
                          >
                            Lihat Detail
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Card Mobile */}
            <div className="md:hidden flex flex-col gap-gutter-md">
              {reports.map((report) => (
                <article
                  key={report.id}
                  className="bg-surface border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-md">
                    <img
                      src={report.photoUrl}
                      alt={report.description}
                      className="w-20 h-20 object-cover rounded-md bg-neutral-container shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="font-mono text-body-md font-bold">#{report.id}</span>
                        <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                          {formatDateWIB(report.createdAt)}
                        </span>
                      </div>
                      <p className="font-body text-body-md font-medium text-on-surface truncate">
                        {report.reporter.name}
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant truncate">
                        {report.kecamatan}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <VerificationBadge isVerified={report.isVerified} compact />
                    <StatusBadge status={report.status} compact />
                  </div>
                  <Link
                    to={`/admin/reports/${report.id}`}
                    className="inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md border border-primary text-primary font-label text-body-md font-semibold hover:bg-primary-container"
                  >
                    Lihat Detail
                  </Link>
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Menampilkan {(pagination.page - 1) * pagination.limit + 1}–
                  {Math.min(pagination.page * pagination.limit, pagination.total)} dari{' '}
                  {pagination.total} laporan
                </span>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md border border-outline bg-surface text-on-surface font-label text-body-md font-semibold disabled:bg-neutral-container disabled:text-on-neutral-container"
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
                    className="inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md border border-primary bg-surface text-primary font-label text-body-md font-semibold disabled:bg-neutral-container disabled:text-on-neutral-container"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
