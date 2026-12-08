import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { AdminLayout } from '../layouts/AdminLayout';
import { api, extractApiError } from '../services/api';
import { AdminReport, AdminReportCounts, PaginationMeta } from '../types';
import { formatDateWIB } from '../utils/format';

type FilterMode = 'all' | 'dilaporkan' | 'diproses' | 'selesai' | 'unverified';

export function AdminReportsPage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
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

  const visibleReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        `#${r.id}`.includes(q) ||
        String(r.id).includes(q) ||
        r.reporter.name.toLowerCase().includes(q) ||
        r.reporter.email.toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const filterChips: Array<{ id: FilterMode; label: string; count: number }> = [
    { id: 'all', label: 'Semua', count: counts.all },
    { id: 'unverified', label: 'Menunggu Verifikasi', count: counts.unverified },
    { id: 'dilaporkan', label: 'Dilaporkan', count: counts.dilaporkan },
    { id: 'diproses', label: 'Diproses', count: counts.diproses },
    { id: 'selesai', label: 'Selesai', count: counts.selesai },
  ];

  const totalForChart = Math.max(counts.dilaporkan + counts.diproses + counts.selesai, 1);
  const pctDilaporkan = Math.round((counts.dilaporkan / totalForChart) * 100);
  const pctDiproses = Math.round((counts.diproses / totalForChart) * 100);
  const pctSelesai = Math.max(0, 100 - pctDilaporkan - pctDiproses);

  return (
    <AdminLayout title="Dashboard & Laporan Masuk">
      <div className="flex flex-col gap-6">
        {/* KPI Summary Cards (Real API Data) */}
        <section aria-label="Ringkasan statistik laporan" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                folder_open
              </span>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                {counts.all}
              </p>
              <p className="font-body text-label-md text-on-surface-variant">Total Laporan</p>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-md bg-warning-container text-orange-accent flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                pending_actions
              </span>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                {counts.unverified}
              </p>
              <p className="font-body text-label-md text-on-surface-variant">Menunggu Verifikasi</p>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-md bg-primary-container/80 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                autorenew
              </span>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                {counts.diproses}
              </p>
              <p className="font-body text-label-md text-on-surface-variant">Sedang Diproses</p>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-md bg-success-container text-success flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined icon-filled text-[22px]" aria-hidden="true">
                check_circle
              </span>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold text-on-surface tabular-nums leading-tight">
                {counts.selesai}
              </p>
              <p className="font-body text-label-md text-on-surface-variant">Laporan Selesai</p>
            </div>
          </div>
        </section>

        {/* Status Distribution Chart (Real API Counts) */}
        {counts.all > 0 && (
          <section className="bg-surface border border-outline-variant rounded-xl p-4 sm:p-5 shadow-card flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-label text-body-md font-semibold text-on-surface">
                Distribusi Status Penanganan
              </h2>
              <div className="flex flex-wrap items-center gap-4 font-label text-label-md text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-accent" />
                  Dilaporkan ({counts.dilaporkan})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                  Diproses ({counts.diproses})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-success" />
                  Selesai ({counts.selesai})
                </span>
              </div>
            </div>
            <div className="h-3 w-full rounded-full bg-neutral-container overflow-hidden flex">
              {counts.dilaporkan > 0 && (
                <div
                  style={{ width: `${pctDilaporkan}%` }}
                  className="bg-orange-accent transition-all duration-500"
                  title={`Dilaporkan: ${counts.dilaporkan}`}
                />
              )}
              {counts.diproses > 0 && (
                <div
                  style={{ width: `${pctDiproses}%` }}
                  className="bg-primary transition-all duration-500"
                  title={`Diproses: ${counts.diproses}`}
                />
              )}
              {counts.selesai > 0 && (
                <div
                  style={{ width: `${pctSelesai}%` }}
                  className="bg-success transition-all duration-500"
                  title={`Selesai: ${counts.selesai}`}
                />
              )}
            </div>
          </section>
        )}

        {/* Filter & Search Toolbar */}
        <div className="bg-surface border border-outline-variant rounded-xl p-3.5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter status laporan">
            {filterChips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleSelectFilter(chip.id)}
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
              placeholder="Cari #ID, pelapor, kecamatan…"
              aria-label="Cari laporan pada halaman ini"
              className="w-full h-[38px] pl-9 pr-3 rounded-md border border-outline-variant bg-background text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:bg-surface focus:border-primary focus:ring-[3px] focus:ring-primary/20 transition-all"
            />
          </div>
        </div>

        {loading && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={() => loadReports(filter, page)} />}
        {!loading && !error && visibleReports.length === 0 && (
          <EmptyState
            icon="filter_alt_off"
            title="Belum ada laporan yang cocok."
            description={
              searchQuery
                ? 'Tidak ada laporan di halaman ini yang cocok dengan kata kunci pencarian Anda.'
                : 'Tidak ada laporan yang cocok dengan filter yang dipilih.'
            }
          />
        )}

        {!loading && !error && visibleReports.length > 0 && (
          <>
            {/* Tabel Desktop */}
            <div className="hidden md:block bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-card animate-fade-up">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-background border-b border-outline-variant">
                    <tr>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        ID
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Foto
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Pelapor
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Kecamatan
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Tanggal
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Verifikasi
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                        Status
                      </th>
                      <th className="py-3 px-4 font-label text-label-md uppercase tracking-wider text-on-surface-variant text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {visibleReports.map((report) => (
                      <tr key={report.id} className="hover:bg-background/70 transition-colors">
                        <td className="py-3 px-4 font-mono text-body-md font-bold text-on-surface">
                          #{report.id}
                        </td>
                        <td className="py-3 px-4">
                          <img
                            src={report.photoUrl}
                            alt={report.description}
                            className="w-16 h-11 object-cover rounded-sm bg-neutral-container border border-outline-variant"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-body text-body-md font-semibold text-on-surface">
                            {report.reporter.name}
                          </p>
                          <p className="font-body text-label-md text-on-surface-variant">
                            {report.reporter.email}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-body text-body-md text-on-surface">
                          {report.kecamatan}
                        </td>
                        <td className="py-3 px-4 font-body text-label-md text-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatDateWIB(report.createdAt, true)}
                        </td>
                        <td className="py-3 px-4">
                          <VerificationBadge isVerified={report.isVerified} compact />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={report.status} compact />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            to={`/admin/reports/${report.id}`}
                            className="inline-flex items-center justify-center gap-1 h-[38px] px-3.5 rounded-md border border-primary/40 bg-primary-container/40 text-primary font-label text-label-md font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                          >
                            <span>Detail</span>
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              arrow_forward
                            </span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Card Mobile */}
            <div className="md:hidden flex flex-col gap-3 animate-fade-up">
              {visibleReports.map((report) => (
                <article
                  key={report.id}
                  className="bg-surface border border-outline-variant rounded-xl p-4 shadow-card flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={report.photoUrl}
                      alt={report.description}
                      className="w-20 h-20 object-cover rounded-md bg-neutral-container shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-body-md font-bold">#{report.id}</span>
                        <span className="font-body text-label-md text-on-surface-variant tabular-nums">
                          {formatDateWIB(report.createdAt)}
                        </span>
                      </div>
                      <p className="font-body text-body-md font-semibold text-on-surface truncate mt-0.5">
                        {report.reporter.name}
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant truncate">
                        {report.kecamatan}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <VerificationBadge isVerified={report.isVerified} compact />
                    <StatusBadge status={report.status} compact />
                  </div>
                  <Link
                    to={`/admin/reports/${report.id}`}
                    className="inline-flex items-center justify-center gap-1 h-[42px] px-4 rounded-md border border-primary/40 bg-primary-container/40 text-primary font-label text-body-md font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    <span>Lihat Detail</span>
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  Menampilkan {(pagination.page - 1) * pagination.limit + 1}–
                  {Math.min(pagination.page * pagination.limit, pagination.total)} dari{' '}
                  {pagination.total} laporan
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
                  <span className="font-body text-label-md text-on-surface-variant tabular-nums px-1">
                    {pagination.page} / {pagination.totalPages}
                  </span>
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
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
