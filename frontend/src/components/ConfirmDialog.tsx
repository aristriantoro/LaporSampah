import { useEffect } from 'react';
import { Button } from './ui/Button';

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
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] animate-fade-in flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-surface border border-outline-variant rounded-lg p-6 max-w-md w-full shadow-elevated animate-scale-in flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center ${
              isDanger ? 'bg-error-container text-error' : 'bg-primary-container text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {isDanger ? 'warning' : 'help'}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h2
              id="confirm-dialog-title"
              className="font-title text-title-lg text-on-surface"
              data-design-text-token="title-lg"
            >
              {title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed" data-design-text-token="body-md">
              {message}
            </p>
          </div>
        </div>

        {note && (
          <div className="bg-background border border-outline-variant rounded-md p-3.5 font-body text-body-md text-on-surface-variant">
            {note}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button variant="secondary" disabled={loading} onClick={onCancel}>
            Batal
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            loading={loading}
            onClick={onConfirm}
          >
            {loading ? 'Memproses…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
