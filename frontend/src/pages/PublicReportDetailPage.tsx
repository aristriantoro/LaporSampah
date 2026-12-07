import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LeafletMap } from '../components/LeafletMap';
import { ErrorState, LoadingState } from '../components/StateViews';
import { KecamatanChip, StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { useRegions } from '../hooks/useRegions';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';
import { NotFoundPage } from './NotFoundPage';

export function PublicReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { regions } = useRegions();
  const [report, setReport] = useState<PublicReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const res = await api.get<{ report: PublicReport }>(`/reports/${id}`);
      setReport(res.data.report);
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status === 404) {
        setNotFound(true);
      } else {
        setError(extractApiError(err));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  if (notFound) {
    return <NotFoundPage />;
  }

  return (
    <PublicLayout>
      <div className="max-w-[1000px] mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div>
          <Link
            to="/reports"
            className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Daftar Laporan</span>
          </Link>
        </div>

        {loading && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={loadDetail} />}

        {!loading && !error && report && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-[0_2px_8px_rgba(18,38,58,0.04)]">
              <div className="aspect-[16/10] max-h-[460px] w-full bg-neutral-container overflow-hidden">
                <img
                  src={report.photoUrl}
                  alt={report.description}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <StatusBadge status={report.status} />
                    {!report.isVerified && <VerificationBadge isVerified={false} />}
                    <KecamatanChip kecamatan={report.kecamatan} />
                  </div>
                  <span className="font-mono text-body-md text-on-surface-variant">
                    #{report.id}
                  </span>
                </div>

                <h1 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                  Detail Laporan Titik Sampah
                </h1>

                <p className="font-body text-body-lg text-on-surface text-pretty" data-design-text-token="body-lg">
                  {report.description}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-md border-t border-outline-variant">
                  <div>
                    <dt className="font-label text-label-md text-on-surface-variant">Lokasi Umum</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium mt-0.5">
                      {report.locationName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-on-surface-variant">Waktu Laporan</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium mt-0.5 tabular-nums">
                      {formatDateWIB(report.createdAt, true)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <section className="bg-surface border border-outline-variant rounded-lg p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md shadow-[0_2px_8px_rgba(18,38,58,0.04)]">
              <div>
                <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                  Lokasi pada Peta
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Area perkiraan di wilayah {report.kecamatan}, Kota Bandar Lampung (koordinat presisi disembunyikan untuk privasi).
                </p>
              </div>
              <LeafletMap
                mode="detail"
                regions={regions}
                report={report}
                heightClass="h-[240px] md:h-[320px]"
                ariaLabel={`Peta lokasi umum laporan di ${report.kecamatan}`}
              />
            </section>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
