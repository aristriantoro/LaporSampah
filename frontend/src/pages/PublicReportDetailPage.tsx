import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LeafletMap } from '../components/LeafletMap';
import { ErrorState, LoadingState } from '../components/StateViews';
import { KecamatanChip, StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { useRegions } from '../hooks/useRegions';
import { PublicLayout } from '../layouts/PublicLayout';
import { api, extractApiError } from '../services/api';
import { PublicReport, ReportStatus } from '../types';
import { formatDateWIB } from '../utils/format';
import { NotFoundPage } from './NotFoundPage';

const STATUS_ORDER: Record<ReportStatus, number> = {
  dilaporkan: 1,
  diproses: 2,
  selesai: 3,
};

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

  const currentStep = report ? STATUS_ORDER[report.status] : 1;

  return (
    <PublicLayout>
      <div className="max-w-[1040px] mx-auto px-page-margin md:px-gutter-xl py-6 md:py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/reports"
            className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-md border border-outline-variant bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Daftar</span>
          </Link>

          {report && (
            <span className="font-mono text-body-md font-semibold text-on-surface-variant">
              Laporan #{report.id}
            </span>
          )}
        </div>

        {loading && <LoadingState cards={0} />}
        {!loading && error && <ErrorState message={error} onRetry={loadDetail} />}

        {!loading && !error && report && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
            {/* Left column: photo + description */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-card">
                <div className="aspect-[16/10] max-h-[440px] w-full bg-neutral-container overflow-hidden">
                  <img
                    src={report.photoUrl}
                    alt={report.description}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 md:p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={report.status} />
                    <VerificationBadge isVerified={report.isVerified} />
                    <KecamatanChip kecamatan={report.kecamatan} />
                  </div>

                  <div>
                    <h1 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                      Keterangan Titik Sampah
                    </h1>
                    <p className="font-body text-body-lg text-on-surface text-pretty mt-2 leading-relaxed" data-design-text-token="body-lg">
                      {report.description}
                    </p>
                  </div>
                </div>
              </div>

              <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 flex flex-col gap-3 shadow-card">
                <div>
                  <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                    Lokasi pada Peta
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                    Area perkiraan di wilayah {report.kecamatan}, Kota Bandar Lampung (koordinat presisi disembunyikan untuk privasi).
                  </p>
                </div>
                <LeafletMap
                  mode="detail"
                  regions={regions}
                  report={report}
                  heightClass="h-[260px] md:h-[320px]"
                  ariaLabel={`Peta lokasi umum laporan di ${report.kecamatan}`}
                />
              </section>
            </div>

            {/* Right column: metadata + progress timeline */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                  Informasi Laporan
                </h2>

                <dl className="flex flex-col gap-3.5 divide-y divide-outline-variant">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-label text-label-md text-on-surface-variant">Lokasi Umum</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium text-right">
                      {report.locationName}
                    </dd>
                  </div>
                  <div className="pt-3.5 flex items-start justify-between gap-3">
                    <dt className="font-label text-label-md text-on-surface-variant">Kecamatan</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium text-right">
                      {report.kecamatan}
                    </dd>
                  </div>
                  <div className="pt-3.5 flex items-start justify-between gap-3">
                    <dt className="font-label text-label-md text-on-surface-variant">Tanggal Laporan</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium tabular-nums text-right">
                      {formatDateWIB(report.createdAt, true)}
                    </dd>
                  </div>
                  <div className="pt-3.5 flex items-start justify-between gap-3">
                    <dt className="font-label text-label-md text-on-surface-variant">Pembaruan Terakhir</dt>
                    <dd className="font-body text-body-md text-on-surface font-medium tabular-nums text-right">
                      {formatDateWIB(report.updatedAt, true)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                  Perkembangan Penanganan
                </h2>

                <ol className="flex flex-col gap-4">
                  {[
                    {
                      step: 1,
                      title: 'Dilaporkan',
                      desc: 'Laporan diterima dan menunggu atau telah lolos verifikasi admin.',
                      icon: 'flag',
                    },
                    {
                      step: 2,
                      title: 'Diproses',
                      desc: 'Laporan sedang dalam tahap tindak lanjut dan penanganan.',
                      icon: 'autorenew',
                    },
                    {
                      step: 3,
                      title: 'Selesai',
                      desc: 'Titik sampah telah ditangani dan dibersihkan.',
                      icon: 'check_circle',
                    },
                  ].map((item) => {
                    const reached = currentStep >= item.step;
                    const isCurrent = currentStep === item.step;
                    return (
                      <li key={item.step} className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                            isCurrent
                              ? 'bg-primary text-on-primary border-primary shadow-sm'
                              : reached
                              ? 'bg-success-container text-success border-success/30'
                              : 'bg-background text-on-surface-variant border-outline-variant'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[18px] ${reached ? 'icon-filled' : ''}`}
                            aria-hidden="true"
                          >
                            {item.icon}
                          </span>
                        </div>
                        <div className="pt-0.5">
                          <p
                            className={`font-label text-body-md font-semibold ${
                              reached ? 'text-on-surface' : 'text-on-surface-variant'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="font-body text-label-md text-on-surface-variant mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
