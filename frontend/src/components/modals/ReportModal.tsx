import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Crosshair, ImagePlus, MapPin, Send, Trash2, X } from 'lucide-react';
import { useRegions } from '../../hooks/useRegions';
import { api, extractApiError } from '../../services/api';
import { PublicReport } from '../../types';
import { detectKecamatan, isInsideBandarLampung } from '../../utils/geo';
import { Banner } from '../Banner';
import { LeafletMap } from '../LeafletMap';
import { useToast } from '../ui/Toast';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: (report: PublicReport) => void;
}

export function ReportModal({ open, onClose, onSubmitted }: ReportModalProps) {
  const { regions, loading: regionsLoading, error: regionsError } = useRegions();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [selectedLat, setSelectedLat] = useState<number | null>(null);
  const [selectedLng, setSelectedLng] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const isInside = useMemo(() => {
    if (selectedLat === null || selectedLng === null) return false;
    return isInsideBandarLampung(selectedLat, selectedLng, regions);
  }, [selectedLat, selectedLng, regions]);

  const detectedKecamatan = useMemo(() => {
    if (!isInside || selectedLat === null || selectedLng === null) return null;
    return detectKecamatan(selectedLat, selectedLng, regions);
  }, [isInside, selectedLat, selectedLng, regions]);

  if (!open) return null;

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
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsError('Lokasi tidak dapat diperoleh. Pastikan izin lokasi telah diberikan.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const canSubmit =
    !regionsError &&
    !regionsLoading &&
    !submitting &&
    Boolean(photoFile) &&
    selectedLat !== null &&
    selectedLng !== null &&
    isInside &&
    description.trim().length > 0;

  const resetForm = () => {
    clearPhoto();
    setSelectedLat(null);
    setSelectedLng(null);
    setGpsError(null);
    setDescription('');
    setSubmitError(null);
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`
    );
  };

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
      showToast(
        `Laporan #${res.data.report.id} berhasil dikirim dan menunggu verifikasi admin.`,
        'success'
      );
      onSubmitted?.(res.data.report);
      resetForm();
      onClose();
    } catch (err) {
      const msg = extractApiError(err);
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-slate-200 relative my-8 animate-scale-in">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-forest-100 text-forest-700 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="report-modal-title" className="font-display font-bold text-lg text-navy-900">
                Buat Laporan Sampah Baru
              </h2>
              <p className="text-xs text-slate-500">
                Unggah foto dan tandai titik di wilayah Kota Bandar Lampung
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup modal laporan"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          {submitError && <Banner variant="error">{submitError}</Banner>}

          {/* Upload Foto */}
          <div>
            <label className="block text-xs font-bold text-navy-900 mb-1.5">
              Foto Bukti Lapangan <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-forest-300 hover:border-forest-500 rounded-2xl bg-forest-50/50 hover:bg-forest-50 cursor-pointer transition-all overflow-hidden relative">
                {!photoPreviewUrl ? (
                  <div className="flex flex-col items-center justify-center text-center px-4">
                    <ImagePlus className="w-7 h-7 text-forest-600 mb-1.5" aria-hidden="true" />
                    <p className="text-xs sm:text-sm font-semibold text-forest-800">
                      Klik untuk pilih foto dari HP atau komputer
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      JPG, PNG, atau WEBP (Maks. 5 MB)
                    </p>
                  </div>
                ) : (
                  <img
                    src={photoPreviewUrl}
                    alt="Preview foto laporan"
                    className="w-full h-full object-cover"
                  />
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {photoPreviewUrl && (
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-navy-900/80 text-white text-xs font-semibold hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
            {photoError && <p className="text-xs font-medium text-red-600 mt-1">{photoError}</p>}
          </div>

          {/* Lokasi Peta & GPS */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-bold text-navy-900">
                Titik Lokasi di Peta <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 text-xs font-semibold transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{gpsLoading ? 'Mencari GPS...' : 'Gunakan Lokasi Saya'}</span>
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200">
              <LeafletMap
                mode="picker"
                regions={regions}
                selectedLat={selectedLat}
                selectedLng={selectedLng}
                isInside={isInside}
                heightClass="h-[220px]"
                ariaLabel="Pilih titik lokasi laporan di Kota Bandar Lampung"
                onSelectLocation={(lat, lng) => {
                  setGpsError(null);
                  setSelectedLat(lat);
                  setSelectedLng(lng);
                }}
              />
            </div>

            {gpsError && <p className="text-xs font-medium text-red-600 mt-1.5">{gpsError}</p>}

            {selectedLat !== null && selectedLng !== null && (
              <div className="mt-2 flex items-center gap-2 text-xs">
                <MapPin
                  className={`w-4 h-4 shrink-0 ${isInside ? 'text-forest-600' : 'text-red-600'}`}
                  aria-hidden="true"
                />
                {isInside ? (
                  <span className="font-semibold text-forest-800">
                    Lokasi valid di Bandar Lampung
                    {detectedKecamatan ? ` (Kec. ${detectedKecamatan})` : ''}
                  </span>
                ) : (
                  <span className="font-semibold text-red-600">
                    Titik berada di luar wilayah Kota Bandar Lampung. Pilih titik di dalam batas kota.
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Deskripsi */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="modal-report-desc" className="text-xs font-bold text-navy-900">
                Deskripsi / Patokan Lokasi <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">{description.length}/300</span>
            </div>
            <textarea
              id="modal-report-desc"
              rows={2}
              maxLength={300}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Tumpukan sampah rumah tangga di bahu Jl. Ryacudu dekat simpang lampu merah..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-forest-500 focus:bg-white transition-all"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 min-h-[46px] py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-2/3 min-h-[46px] py-3 rounded-xl bg-forest-600 hover:bg-forest-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none text-white font-bold text-sm shadow-glow transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Mengirim...' : 'Kirim Laporan Sekarang'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
