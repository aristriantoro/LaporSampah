import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LeafletMap } from '../components/LeafletMap';
import { ErrorState, LoadingState } from '../components/StateViews';
import { KecamatanChip, StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { useRegions } from '../hooks/useRegions';
import { AdminLayout } from '../layouts/AdminLayout';
import { api, extractApiError } from '../services/api';
import { AdminReport, ReportStatus } from '../types';
import { formatDateWIB, formatStatusLabel } from '../utils/format';

export function AdminReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { regions } = useRegions();
  const { showToast } = useToast();

  const [report, setReport] = useState<AdminReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [pendingStatus, setPendingStatus] = useState<ReportStatus | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setConflictError(null);
    try {
      const res = await api.get<{ report: AdminReport }>(`/admin/reports/${id}`);
      setReport(res.data.report);
    } catch (err) {
      setError(extractApiError(err, 'Laporan tidak ditemukan.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleVerify = async (verified: boolean) => {
    if (!report) return;
    setBusy(true);
    setActionError(null);
    setActionSuccess(null);
    setConflictError(null);
    try {
      const res = await api.patch<{ report: AdminReport }>(`/admin/reports/${report.id}/verify`, {
        verified,
        expectedUpdatedAt: report.updatedAt,
      });
      setReport(res.data.report);
      const msg = verified
        ? 'Laporan berhasil diverifikasi dan sekarang tampil pada peta publik.'
        : 'Verifikasi laporan dicabut. Laporan tidak lagi tampil di publik.';
      setActionSuccess(msg);
      showToast(verified ? 'Laporan diverifikasi.' : 'Verifikasi dicabut.', 'success');
      setConfirmRevoke(false);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setConflictError(extractApiError(err));
      } else {
        setActionError(extractApiError(err));
      }
      setConfirmRevoke(false);
    } finally {
      setBusy(false);
    }
  };

  const handleStatusConfirm = async () => {
    if (!report || !pendingStatus) return;
    setBusy(true);
    setActionError(null);
    setActionSuccess(null);
    setConflictError(null);
    try {
      const res = await api.patch<{ report: AdminReport }>(`/reports/${report.id}/status`, {
        status: pendingStatus,
        expectedUpdatedAt: report.updatedAt,
      });
      setReport(res.data.report);
      const msg = `Status laporan diperbarui menjadi ${formatStatusLabel(pendingStatus)}.`;
      setActionSuccess(msg);
      showToast(msg, 'success');
      setPendingStatus(null);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setConflictError(extractApiError(err));
      } else {
        setActionError(extractApiError(err));
      }
      setPendingStatus(null);
    } finally {
      setBusy(false);
    }
  };

  const handleSoftDelete = async () => {
    if (!report) return;
    setBusy(true);
    setActionError(null);
    try {
      await api.delete(`/admin/reports/${report.id}`);
      showToast(`Laporan #${report.id} berhasil dihapus.`, 'info');
      navigate('/admin', { replace: true });
    } catch (err) {
      setActionError(extractApiError(err));
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  };

  const canMoveTo = (target: ReportStatus): boolean => {
    if (!report) return false;
    if (report.status === target) return false;
    if (!report.isVerified && (target === 'diproses' || target === 'selesai')) return false;
    if (report.status === 'dilaporkan') return target === 'diproses';
    if (report.status === 'diproses') return target === 'selesai' || target === 'dilaporkan';
    if (report.status === 'selesai') return target === 'diproses';
    return false;
  };

  return (
    <AdminLayout title={report ? `Detail Laporan #${report.id}` : 'Detail Laporan'}>
      <div className="flex flex-col gap-5">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Laporan Masuk</span>
          </Link>
        </div>

        {loading && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={loadDetail} />}

        {!loading && !error && report && (
          <>
            {conflictError && (
              <Banner variant="warning">
                <div className="flex items-center justify-between gap-4">
                  <span>{conflictError}</span>
                  <button type="button" onClick={loadDetail} className="underline font-semibold shrink-0">
                    Muat Ulang
                  </button>
                </div>
              </Banner>
            )}
            {actionError && <Banner variant="error">{actionError}</Banner>}
            {actionSuccess && <Banner variant="success">{actionSuccess}</Banner>}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
              {/* Kolom kiri: Foto, Keterangan, Peta */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-card">
                  <div className="aspect-[16/10] bg-neutral-container">
                    <img
                      src={report.photoUrl}
                      alt={report.description}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 md:p-6 flex flex-col gap-2">
                    <h2 className="font-title text-title-lg text-on-surface">Keterangan Pelapor</h2>
                    <p className="font-body text-body-lg text-on-surface text-pretty leading-relaxed">
                      {report.description}
                    </p>
                  </div>
                </div>

                <div className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 flex flex-col gap-3 shadow-card">
                  <h2 className="font-title text-title-lg text-on-surface">Lokasi Persis pada Peta</h2>
                  <LeafletMap
                    mode="detail"
                    regions={regions}
                    report={report}
                    exactCoords={{ lat: report.exactLatitude, lng: report.exactLongitude }}
                    heightClass="h-[300px] md:h-[360px]"
                    ariaLabel={`Peta lokasi persis laporan #${report.id}`}
                  />
                </div>
              </div>

              {/* Kolom kanan: Metadata & Aksi Admin */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <VerificationBadge isVerified={report.isVerified} />
                    <StatusBadge status={report.status} />
                  </div>

                  <dl className="flex flex-col gap-3.5 divide-y divide-outline-variant">
                    <div className="flex justify-between gap-4">
                      <dt className="font-label text-label-md text-on-surface-variant">Nomor Laporan</dt>
                      <dd className="font-mono text-body-md font-bold text-on-surface">#{report.id}</dd>
                    </div>
                    <div className="pt-3.5 flex justify-between gap-4">
                      <dt className="font-label text-label-md text-on-surface-variant">Wilayah</dt>
                      <dd className="text-right">
                        <KecamatanChip kecamatan={report.kecamatan} />
                        {report.kelurahan && (
                          <p className="font-body text-label-md text-on-surface-variant mt-1">
                            Kelurahan {report.kelurahan}
                          </p>
                        )}
                      </dd>
                    </div>
                    <div className="pt-3.5 flex justify-between gap-4">
                      <dt className="font-label text-label-md text-on-surface-variant">Koordinat Persis</dt>
                      <dd className="font-mono text-label-md text-on-surface tabular-nums">
                        {report.exactLatitude.toFixed(6)}, {report.exactLongitude.toFixed(6)}
                      </dd>
                    </div>
                    <div className="pt-3.5 flex justify-between gap-4">
                      <dt className="font-label text-label-md text-on-surface-variant">Tanggal Laporan</dt>
                      <dd className="font-body text-body-md text-on-surface tabular-nums text-right">
                        {formatDateWIB(report.createdAt, true)}
                      </dd>
                    </div>
                    <div className="pt-3.5 flex flex-col gap-0.5">
                      <dt className="font-label text-label-md text-on-surface-variant">Akun Pelapor</dt>
                      <dd className="font-body text-body-md font-semibold text-on-surface">
                        {report.reporter.name}
                      </dd>
                      <dd className="font-body text-label-md text-on-surface-variant">
                        {report.reporter.email}
                      </dd>
                    </div>
                    {report.verifiedAt && (
                      <div className="pt-3.5 flex flex-col gap-0.5">
                        <dt className="font-label text-label-md text-on-surface-variant">Diverifikasi</dt>
                        <dd className="font-body text-body-md text-on-surface tabular-nums">
                          {formatDateWIB(report.verifiedAt, true)}
                          {report.verifiedByName ? ` oleh ${report.verifiedByName}` : ''}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                {/* Kontrol Verifikasi */}
                <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-3">
                  <h2 className="font-title text-title-lg text-on-surface">Verifikasi Laporan</h2>
                  {!report.isVerified ? (
                    <Button
                      variant="success"
                      size="lg"
                      fullWidth
                      loading={busy}
                      icon="verified"
                      onClick={() => handleVerify(true)}
                    >
                      Verifikasi Laporan
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="md"
                      fullWidth
                      disabled={busy || report.status !== 'dilaporkan'}
                      onClick={() => setConfirmRevoke(true)}
                    >
                      Cabut Verifikasi
                    </Button>
                  )}
                  {report.isVerified && report.status !== 'dilaporkan' && (
                    <p className="font-body text-label-md text-on-surface-variant">
                      Kembalikan status ke Dilaporkan terlebih dahulu untuk mencabut verifikasi.
                    </p>
                  )}
                </section>

                {/* Kontrol Ubah Status */}
                <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-3">
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">Ubah Status</h2>
                    {!report.isVerified && (
                      <p className="font-body text-body-md text-on-surface-variant mt-1">
                        Verifikasi laporan terlebih dahulu untuk mengubah status.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 bg-background p-1.5 rounded-lg border border-outline-variant">
                    {(['dilaporkan', 'diproses', 'selesai'] as ReportStatus[]).map((st) => {
                      const isCurrent = report.status === st;
                      const allowed = canMoveTo(st);
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={busy || !allowed}
                          onClick={() => setPendingStatus(st)}
                          className={`min-h-[42px] px-2 rounded-md font-label text-label-md font-semibold transition-all ${
                            isCurrent
                              ? 'bg-primary text-on-primary shadow-sm'
                              : allowed
                              ? 'bg-surface text-on-surface hover:bg-primary-container hover:text-primary border border-outline-variant'
                              : 'text-on-surface-variant/50 cursor-not-allowed'
                          }`}
                        >
                          {formatStatusLabel(st)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-body text-label-md text-on-surface-variant">
                    Perubahan status berlangsung berurutan satu langkah: Dilaporkan → Diproses → Selesai.
                  </p>
                </section>

                {/* Hapus laporan spam/tidak valid (OQ-02 soft delete) */}
                <section className="bg-surface border border-error/25 rounded-xl p-5 flex items-center justify-between gap-4 shadow-card">
                  <div>
                    <p className="font-label text-body-md font-semibold text-on-surface">
                      Laporan Tidak Valid / Spam
                    </p>
                    <p className="font-body text-label-md text-on-surface-variant mt-0.5">
                      Hapus laporan dari daftar aktif dan peta publik.
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="md"
                    disabled={busy}
                    icon="delete"
                    onClick={() => setConfirmDelete(true)}
                    className="shrink-0"
                  >
                    Hapus
                  </Button>
                </section>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title="Ubah status laporan?"
        message={
          pendingStatus
            ? `Status laporan #${report?.id} akan diubah dari ${
                report ? formatStatusLabel(report.status) : ''
              } menjadi ${formatStatusLabel(pendingStatus)}.`
            : ''
        }
        note="Perubahan status terlihat oleh pelapor dan masyarakat (jika laporan terverifikasi)."
        confirmLabel="Ya, Ubah Status"
        loading={busy}
        onConfirm={handleStatusConfirm}
        onCancel={() => setPendingStatus(null)}
      />

      <ConfirmDialog
        open={confirmRevoke}
        title="Cabut verifikasi laporan?"
        message={`Laporan #${report?.id} tidak akan lagi tampil pada peta dan daftar laporan publik.`}
        confirmLabel="Ya, Cabut Verifikasi"
        loading={busy}
        onConfirm={() => handleVerify(false)}
        onCancel={() => setConfirmRevoke(false)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus laporan ini?"
        message={`Laporan #${report?.id} akan dihapus dari tampilan publik dan daftar admin.`}
        note="Gunakan hanya untuk laporan spam atau tidak valid."
        confirmLabel="Ya, Hapus"
        variant="danger"
        loading={busy}
        onConfirm={handleSoftDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </AdminLayout>
  );
}
