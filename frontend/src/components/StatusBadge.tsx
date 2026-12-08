import { BadgeCheck, CheckCircle2, Clock, Flag, MapPin, RefreshCw } from 'lucide-react';
import { ReportStatus } from '../types';
import { formatStatusLabel } from '../utils/format';

interface StatusBadgeProps {
  status: ReportStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  ReportStatus,
  { container: string; dot: string; Icon: typeof Flag }
> = {
  dilaporkan: {
    container: 'bg-amber-100 text-amber-800 border border-amber-200',
    dot: 'bg-amber-500',
    Icon: Flag,
  },
  diproses: {
    container: 'bg-sky-100 text-sky-800 border border-sky-200',
    dot: 'bg-sky-500',
    Icon: RefreshCw,
  },
  selesai: {
    container: 'bg-forest-100 text-forest-800 border border-forest-200',
    dot: 'bg-forest-600',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];
  return (
    <span
      role="status"
      data-component-id={`badge-status-${status}`}
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } rounded-full font-semibold whitespace-nowrap backdrop-blur-xs ${style.container}`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{formatStatusLabel(status)}</span>
    </span>
  );
}

interface VerificationBadgeProps {
  isVerified: boolean;
  compact?: boolean;
}

export function VerificationBadge({ isVerified, compact = false }: VerificationBadgeProps) {
  const Icon = isVerified ? BadgeCheck : Clock;
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } rounded-full font-semibold whitespace-nowrap ${
        isVerified
          ? 'bg-forest-100 text-forest-800 border border-forest-200'
          : 'bg-slate-100 text-slate-700 border border-slate-200'
      }`}
    >
      <Icon className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
      <span>{isVerified ? 'Terverifikasi' : 'Menunggu Verifikasi'}</span>
    </span>
  );
}

export function KecamatanChip({ kecamatan }: { kecamatan: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-50 border border-forest-200 text-forest-800 text-xs font-semibold">
      <MapPin className="w-3.5 h-3.5 text-forest-600 shrink-0" aria-hidden="true" />
      <span>Kec. {kecamatan}</span>
    </span>
  );
}
