import { ReportStatus } from '../types';
import { formatStatusLabel } from '../utils/format';

interface StatusBadgeProps {
  status: ReportStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  ReportStatus,
  { container: string; dot: string; icon: string; filled?: boolean }
> = {
  dilaporkan: {
    container: 'bg-warning-container text-on-warning-container border border-orange-accent/25',
    dot: 'bg-orange-accent',
    icon: 'flag',
  },
  diproses: {
    container: 'bg-primary-container text-on-primary-container border border-primary/20',
    dot: 'bg-primary',
    icon: 'autorenew',
  },
  selesai: {
    container: 'bg-success-container text-on-success-container border border-success/20',
    dot: 'bg-success',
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
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-label-md'
      } rounded-full font-label font-semibold whitespace-nowrap ${style.container}`}
      data-design-text-token="label-md"
    >
      <span
        className={`material-symbols-outlined ${compact ? 'text-[13px]' : 'text-[15px]'} ${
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
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-label-md'
      } rounded-full font-label font-semibold whitespace-nowrap ${
        isVerified
          ? 'bg-success-container text-on-success-container border border-success/20'
          : 'bg-neutral-container text-on-neutral-container border border-outline-variant'
      }`}
      data-design-text-token="label-md"
    >
      <span
        className={`material-symbols-outlined ${compact ? 'text-[13px]' : 'text-[15px]'} ${
          isVerified ? 'icon-filled' : ''
        }`}
        aria-hidden="true"
      >
        {isVerified ? 'verified' : 'schedule'}
      </span>
      <span>{isVerified ? 'Terverifikasi' : 'Menunggu verifikasi'}</span>
    </span>
  );
}

export function KecamatanChip({ kecamatan }: { kecamatan: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/80 text-on-primary-container border border-primary/15 font-label text-label-md font-semibold whitespace-nowrap"
      data-design-text-token="label-md"
    >
      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
        pin_drop
      </span>
      <span>Kec. {kecamatan}</span>
    </span>
  );
}
