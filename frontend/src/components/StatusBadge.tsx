import { ReportStatus } from '../types';
import { formatStatusLabel } from '../utils/format';

interface StatusBadgeProps {
  status: ReportStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  ReportStatus,
  { container: string; icon: string; filled?: boolean }
> = {
  dilaporkan: {
    container: 'bg-warning-container text-on-warning-container',
    icon: 'flag',
  },
  diproses: {
    container: 'bg-primary-container text-on-primary-container',
    icon: 'autorenew',
  },
  selesai: {
    container: 'bg-success-container text-on-success-container',
    icon: 'check_circle',
    filled: true,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];
  return (
    <span
      role="status"
      data-component-id={`badge-status-${status}`}
      className={`inline-flex items-center gap-gutter-xs ${
        compact ? 'px-gutter-sm py-0.5' : 'px-gutter-md py-gutter-xs'
      } rounded-full font-label text-label-md ${style.container}`}
      data-design-text-token="label-md"
    >
      <span
        className={`material-symbols-outlined ${compact ? 'text-[14px]' : 'text-[16px]'} ${
          style.filled ? 'icon-filled' : ''
        }`}
        aria-hidden="true"
      >
        {style.icon}
      </span>
      <span>{formatStatusLabel(status)}</span>
    </span>
  );
}

interface VerificationBadgeProps {
  isVerified: boolean;
  compact?: boolean;
}

export function VerificationBadge({ isVerified, compact = false }: VerificationBadgeProps) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-gutter-xs ${
        compact ? 'px-gutter-sm py-0.5' : 'px-gutter-md py-gutter-xs'
      } rounded-full font-label text-label-md ${
        isVerified
          ? 'bg-success-container text-on-success-container'
          : 'bg-neutral-container text-on-neutral-container'
      }`}
      data-design-text-token="label-md"
    >
      <span
        className={`material-symbols-outlined ${compact ? 'text-[14px]' : 'text-[16px]'} ${
          isVerified ? 'icon-filled' : ''
        }`}
        aria-hidden="true"
      >
        {isVerified ? 'check_circle' : 'schedule'}
      </span>
      <span>{isVerified ? 'Terverifikasi' : 'Menunggu verifikasi'}</span>
    </span>
  );
}

export function KecamatanChip({ kecamatan }: { kecamatan: string }) {
  return (
    <span
      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-md"
      data-design-text-token="label-md"
    >
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        pin_drop
      </span>
      <span>Kecamatan: {kecamatan}</span>
    </span>
  );
}
