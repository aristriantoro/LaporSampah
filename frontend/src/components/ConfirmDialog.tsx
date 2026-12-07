import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  note?: string;
  confirmLabel: string;
  variant?: 'primary' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  note,
  confirmLabel,
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-surface border border-outline-variant rounded-lg p-gutter-xl max-w-md w-full shadow-xl flex flex-col gap-gutter-lg">
        <div className="flex items-start gap-gutter-md">
          <div
            className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center ${
              isDanger ? 'bg-error-container text-error' : 'bg-primary-container text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {isDanger ? 'warning' : 'help'}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h2
              id="confirm-dialog-title"
              className="font-title text-title-lg text-on-surface"
              data-design-text-token="title-lg"
            >
              {title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant" data-design-text-token="body-md">
              {message}
            </p>
          </div>
        </div>

        {note && (
          <div className="bg-background border border-outline-variant rounded-md p-gutter-md font-body text-body-md text-on-surface-variant">
            {note}
          </div>
        )}

        <div className="flex items-center justify-end gap-gutter-md">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md border border-outline bg-surface text-on-surface font-label text-body-md font-semibold hover:bg-background focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center h-[44px] px-gutter-lg rounded-md font-label text-body-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30 disabled:opacity-60 ${
              isDanger
                ? 'bg-error text-on-error hover:bg-on-error-container'
                : 'bg-primary text-on-primary hover:bg-primary-dark'
            }`}
          >
            {loading ? 'Memproses…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
