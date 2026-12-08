import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banner } from '../components/Banner';
import { LeafletMap } from '../components/LeafletMap';
import { Logo } from '../components/Logo';
import { KecamatanChip, StatusBadge, VerificationBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { useRegions } from '../hooks/useRegions';
import { api, extractApiError } from '../services/api';
import { PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';
import { detectKecamatan, isInsideBandarLampung } from '../utils/geo';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

export function ReportFormPage() {
  const { regions, loading: regionsLoading, error: regionsError, reload: reloadRegions } = useRegions();

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [selectedLat, setSelectedLat] = useState<number | null>(null);
  const [selectedLng, setSelectedLng] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<PublicReport | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`
  );

  const isInside = useMemo(() => {
    if (selectedLat === null || selectedLng === null) return false;
    return isInsideBandarLampung(selectedLat, selectedLng, regions);
  }, [selectedLat, selectedLng, regions]);

  const detectedKecamatan = useMemo(() => {
    if (!isInside || selectedLat === null || selectedLng === null) return null;
    return detectKecamatan(selectedLat, selectedLng, regions);
  }, [isInside, selectedLat, selectedLng, regions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    if (!ALLOWED_MIME.has(file.type.toLowerCase()) || !ALLOWED_EXT.test(file.name)) {
      setPhotoFile(null);
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
      setPhotoError('Foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setPhotoFile(null);
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
      setPhotoError('Ukuran foto maksimal 5 MB.');
      return;
    }

    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoError(null);
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(null);
  };

  const handleUseMyLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Lokasi tidak dapat diperoleh. Pastikan izin lokasi telah diberikan.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSelectedLat(pos.coords.latitude);
        setSelectedLng(pos.coords.longitude);
        setGpsAccuracy(pos.coords.accuracy);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsError('Lokasi tidak dapat diperoleh. Pastikan izin lokasi telah diberikan.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleMapSelect = (lat: number, lng: number) => {
    setGpsError(null);
    setGpsAccuracy(null);
    setSelectedLat(lat);
    setSelectedLng(lng);
  };

  const missingReason = useMemo(() => {
    if (regionsError) return 'Batas wilayah belum dimuat. Muat ulang data wilayah terlebih dahulu.';
    if (!photoFile) return 'Silakan unggah foto sampah.';
    if (selectedLat === null || selectedLng === null) return 'Silakan tentukan lokasi.';
    if (!isInside) return 'Pilih lokasi di dalam wilayah Kota Bandar Lampung untuk melanjutkan.';
    if (description.trim().length === 0) return 'Deskripsi laporan belum diisi.';
    return null;
  }, [regionsError, photoFile, selectedLat, selectedLng, isInside, description]);

  const canSubmit = !missingReason && !regionsLoading && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !photoFile || selectedLat === null || selectedLng === null) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const formData = new FormData();
      formData.append('photo', photoFile);
      formData.append('latitude', String(selectedLat));
      formData.append('longitude', String(selectedLng));
      formData.append('description', description.trim());

      const res = await api.post<{ report: PublicReport }>('/reports', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Idempotency-Key': idempotencyKey,
        },
      });
      setSubmittedReport(res.data.report);
    } catch (err) {
      setSubmitError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedReport) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="bg-surface border-b border-outline-variant px-page-margin h-16 flex items-center justify-center">
          <Logo size="sm" />
        </header>

        <main className="flex-1 flex items-center justify-center p-page-margin md:p-gutter-xl">
          <section className="max-w-md w-full animate-fade-up bg-surface border border-outline-variant rounded-xl p-6 sm:p-8 shadow-card flex flex-col items-center text-center gap-5">
            <div className="w-[72px] h-[72px] rounded-full bg-success-container text-success flex items-center justify-center">
              <span className="material-symbols-outlined icon-filled text-[42px]" aria-hidden="true">
                check_circle
              </span>
            </div>

            <div>
              <h1 className="font-headline text-headline-lg text-on-surface" data-design-text-token="headline-lg">
                Laporan berhasil dikirim.
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1.5">
                Laporan sedang diperiksa admin sebelum ditampilkan pada peta publik.
              </p>
            </div>

            <div className="w-full bg-background border border-outline-variant rounded-lg p-4 text-left flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface-variant">Nomor Laporan</span>
                <span className="font-mono text-body-lg font-bold text-on-surface">
                  #{submittedReport.id}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-md text-on-surface-variant">Lokasi</span>
                <span className="font-body text-body-md font-medium text-on-surface text-right">
                  {submittedReport.locationName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-label text-label-md text-on-surface-variant">Tanggal</span>
                <span className="font-body text-body-md text-on-surface tabular-nums">
                  {formatDateWIB(submittedReport.createdAt, true)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant">
                <StatusBadge status={submittedReport.status} />
                <VerificationBadge isVerified={submittedReport.isVerified} />
              </div>
            </div>

            <div className="w-full flex flex-col gap-2.5">
              <Link
                to="/my-reports"
                className="inline-flex items-center justify-center w-full h-[46px] px-5 rounded-md bg-primary text-on-primary font-label text-body-md font-semibold hover:bg-primary-dark transition-colors"
              >
                Lihat Laporan Saya
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center w-full h-[46px] px-5 rounded-md border border-outline-variant bg-surface text-primary font-label text-body-md font-semibold hover:bg-primary-container/50 transition-colors"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col pb-[136px]">
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant px-page-margin md:px-gutter-xl h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Kembali ke Beranda"
            className="w-[40px] h-[40px] rounded-md border border-outline-variant bg-surface flex items-center justify-center hover:bg-background transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <div>
            <h1 className="font-title text-[18px] sm:text-title-lg text-on-surface leading-tight" data-design-text-token="title-lg">
              Laporkan Titik Sampah
            </h1>
            <p className="hidden sm:block font-body text-label-md text-on-surface-variant">
              Lengkapi foto, titik lokasi di Bandar Lampung, dan keterangan singkat.
            </p>
          </div>
        </div>
        <Logo size="sm" showText={false} />
      </header>

      <form onSubmit={handleSubmit} className="max-w-[1280px] w-full mx-auto px-page-margin md:px-gutter-xl py-6 md:py-8 flex flex-col gap-6">
        {regionsError && (
          <Banner variant="error">
            <div className="flex items-center justify-between gap-4">
              <span>{regionsError}</span>
              <button type="button" onClick={reloadRegions} className="underline font-semibold shrink-0">
                Coba Lagi
              </button>
            </div>
          </Banner>
        )}

        {submitError && <Banner variant="error">{submitError}</Banner>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Foto + Deskripsi */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* 1. Foto Sampah */}
            <section
              className={`bg-surface border ${
                photoError ? 'border-error' : photoFile ? 'border-success/50' : 'border-outline-variant'
              } rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-4 transition-colors`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-on-primary font-label text-label-md font-bold">
                      1
                    </span>
                    <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                      Foto Sampah
                    </h2>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    Format JPG, JPEG, PNG, atau WEBP. Maksimal 5 MB.
                  </p>
                </div>
                {photoFile && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold shrink-0">
                    <span className="material-symbols-outlined icon-filled text-[14px]" aria-hidden="true">
                      check_circle
                    </span>
                    Siap
                  </span>
                )}
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />

              {photoError && (
                <div
                  role="alert"
                  className="border-2 border-dashed border-error bg-error-container/30 rounded-lg p-5 flex flex-col items-center text-center gap-2"
                >
                  <span className="material-symbols-outlined text-[32px] text-error" aria-hidden="true">
                    broken_image
                  </span>
                  <p className="font-body text-body-md font-semibold text-on-error-container">
                    {photoError}
                  </p>
                </div>
              )}

              {photoPreviewUrl ? (
                <div className="flex flex-col gap-3">
                  <div className="relative aspect-[16/10] rounded-lg overflow-hidden border border-outline-variant bg-neutral-container">
                    <img
                      src={photoPreviewUrl}
                      alt="Pratinjau foto titik sampah"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="secondary"
                      size="md"
                      icon="sync"
                      onClick={() => galleryInputRef.current?.click()}
                    >
                      Ganti Foto
                    </Button>
                    <Button
                      variant="ghost"
                      size="md"
                      icon="delete"
                      onClick={clearPhoto}
                      className="border border-outline-variant"
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-outline-variant rounded-lg p-5 bg-background/60 flex flex-col items-center text-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      add_a_photo
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                    <Button
                      variant="primary"
                      size="md"
                      icon="photo_camera"
                      onClick={() => cameraInputRef.current?.click()}
                    >
                      Ambil Foto
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      icon="upload_file"
                      onClick={() => galleryInputRef.current?.click()}
                    >
                      Pilih Galeri
                    </Button>
                  </div>
                </div>
              )}
            </section>

            {/* 3. Keterangan Laporan */}
            <section className="bg-surface border border-outline-variant rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-on-primary font-label text-label-md font-bold">
                    3
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                    Keterangan Laporan
                  </h2>
                </div>
                <span
                  aria-live="polite"
                  className="font-label text-label-md text-on-surface-variant tabular-nums"
                >
                  {description.length}/300
                </span>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="sr-only">Deskripsi kondisi sampah</span>
                <textarea
                  rows={4}
                  maxLength={300}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan kondisi sampah, perkiraan volume, atau patokan terdekat."
                  className="w-full p-3.5 rounded-md border border-outline bg-surface text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 resize-none transition-all"
                />
              </label>
            </section>
          </div>

          {/* Kolom Kanan: 2. Lokasi Sampah */}
          <div className="lg:col-span-7">
            <section
              className={`bg-surface border ${
                selectedLat !== null && !isInside
                  ? 'border-error'
                  : isInside
                  ? 'border-success/50'
                  : 'border-outline-variant'
              } rounded-xl p-5 md:p-6 shadow-card flex flex-col gap-4 transition-colors`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-on-primary font-label text-label-md font-bold">
                      2
                    </span>
                    <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
                      Lokasi Sampah
                    </h2>
                    {isInside && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-semibold">
                        <span className="material-symbols-outlined icon-filled text-[13px]" aria-hidden="true">
                          check_circle
                        </span>
                        Valid
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    Ambil koordinat GPS atau klik dan geser marker langsung pada peta Bandar Lampung.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="md"
                  icon="my_location"
                  loading={gpsLoading}
                  onClick={handleUseMyLocation}
                  className="shrink-0"
                >
                  {gpsLoading ? 'Mencari Lokasi…' : 'Gunakan Lokasi Saya'}
                </Button>
              </div>

              {gpsError && (
                <Banner variant="warning">
                  {gpsError} Silakan tentukan titik lokasi secara manual pada peta di bawah ini.
                </Banner>
              )}

              {gpsAccuracy !== null && gpsAccuracy > 100 && (
                <Banner variant="warning">
                  Akurasi GPS rendah (±{Math.round(gpsAccuracy)} m). Geser marker bila perlu agar titik lebih tepat.
                </Banner>
              )}

              <LeafletMap
                mode="picker"
                regions={regions}
                selectedLat={selectedLat}
                selectedLng={selectedLng}
                isInside={isInside}
                gpsAccuracyMeters={gpsAccuracy}
                onSelectLocation={handleMapSelect}
                heightClass="h-[290px] md:h-[400px]"
                ariaLabel="Peta pemilihan titik lokasi sampah di Kota Bandar Lampung"
              />

              {selectedLat !== null && selectedLng !== null && (
                <div className="flex flex-col gap-2.5">
                  {isInside ? (
                    <Banner variant="success">
                      Lokasi berada di dalam wilayah Kota Bandar Lampung.
                    </Banner>
                  ) : (
                    <Banner variant="error">
                      <div>
                        <p className="font-semibold">Lokasi berada di luar wilayah Kota Bandar Lampung.</p>
                        <p className="font-normal mt-0.5">
                          Laporan hanya dapat dibuat di dalam wilayah Kota Bandar Lampung.
                        </p>
                      </div>
                    </Banner>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 bg-background border border-outline-variant rounded-md px-3.5 py-2.5">
                    {detectedKecamatan ? (
                      <KecamatanChip kecamatan={detectedKecamatan} />
                    ) : (
                      <span className="font-label text-label-md text-on-surface-variant">
                        Kecamatan belum terdeteksi
                      </span>
                    )}
                    <span className="font-mono text-label-md text-on-surface-variant tabular-nums">
                      {selectedLat.toFixed(5)}, {selectedLng.toFixed(5)}
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Sticky bottom submit bar */}
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-outline-variant px-page-margin py-3 pb-safe shadow-elevated">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-center sm:text-left">
              <span
                className={`material-symbols-outlined text-[18px] shrink-0 ${
                  canSubmit ? 'text-success icon-filled' : 'text-on-surface-variant'
                }`}
                aria-hidden="true"
              >
                {canSubmit ? 'check_circle' : 'info'}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                {missingReason || 'Semua data lengkap dan valid. Siap mengirim laporan.'}
              </p>
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={!canSubmit}
              icon="send"
              className="w-full sm:w-auto sm:min-w-[210px]"
            >
              {submitting ? 'Mengirim…' : 'Kirim Laporan'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
