import { Link } from 'react-router-dom';
import { PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';
import { StatusBadge } from './StatusBadge';

export function ReportCard({ report }: { report: PublicReport }) {
  return (
    <article className="group bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-surface-enter flex flex-col">
      <Link to={`/reports/${report.id}`} className="relative aspect-[16/10] bg-neutral-container overflow-hidden block">
        <img
          src={report.photoUrl}
          alt={report.description}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 shadow-sm">
          <StatusBadge status={report.status} />
        </div>
        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-sm bg-on-surface/75 text-surface font-mono text-[11px] font-semibold">
          #{report.id}
        </span>
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p
            className="font-body text-body-lg font-medium text-on-surface line-clamp-2 text-pretty leading-snug"
            data-design-text-token="body-lg"
          >
            {report.description}
          </p>
          <div className="flex items-center gap-1.5 text-on-surface-variant font-body text-label-md">
            <span className="material-symbols-outlined text-[16px] text-primary shrink-0" aria-hidden="true">
              location_on
            </span>
            <span className="truncate">{report.kecamatan}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-on-surface-variant font-body text-label-md tabular-nums">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              calendar_today
            </span>
            <span>{formatDateWIB(report.createdAt)}</span>
          </span>

          <Link
            to={`/reports/${report.id}`}
            className="inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-md bg-primary-container/60 text-primary font-label text-label-md font-semibold hover:bg-primary hover:text-on-primary transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
          >
            <span>Lihat Detail</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
