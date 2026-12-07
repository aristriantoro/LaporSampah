import { Link } from 'react-router-dom';
import { PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';
import { StatusBadge } from './StatusBadge';

export function ReportCard({ report }: { report: PublicReport }) {
  return (
    <article className="bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-[0_2px_8px_rgba(18,38,58,0.04)] flex flex-col">
      <div className="relative aspect-[16/10] bg-neutral-container overflow-hidden">
        <img
          src={report.photoUrl}
          alt={report.description}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-gutter-md left-gutter-md shadow-sm">
          <StatusBadge status={report.status} />
        </div>
      </div>

      <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
        <p
          className="font-body text-body-lg text-on-surface line-clamp-2 text-pretty"
          data-design-text-token="body-lg"
        >
          {report.description}
        </p>

        <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs text-on-surface-variant font-body text-body-md min-w-0">
            <span className="material-symbols-outlined text-[18px] text-primary shrink-0" aria-hidden="true">
              location_on
            </span>
            <span className="truncate">{report.kecamatan}</span>
            <span aria-hidden="true">•</span>
            <span className="shrink-0 tabular-nums">{formatDateWIB(report.createdAt)}</span>
          </div>

          <Link
            to={`/reports/${report.id}`}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-md rounded-md text-primary font-label text-body-md font-semibold hover:bg-primary-container transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
