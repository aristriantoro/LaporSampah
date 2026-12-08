import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { PublicReport } from '../types';
import { formatDateWIB } from '../utils/format';
import { StatusBadge } from './StatusBadge';

export function ReportCard({ report }: { report: PublicReport }) {
  return (
    <article className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 hover:border-forest-300 shadow-card hover:shadow-soft transition-all flex flex-col justify-between group">
      <div>
        <Link
          to={`/reports/${report.id}`}
          className="relative h-44 w-full bg-slate-100 overflow-hidden block"
        >
          <img
            src={report.photoUrl}
            alt={report.description}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 shadow-xs">
            <StatusBadge status={report.status} />
          </div>
          <span className="absolute bottom-3 right-3 bg-navy-900/80 backdrop-blur-xs text-white px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold">
            #{report.id}
          </span>
        </Link>

        <div className="p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-700 mb-2">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Kec. {report.kecamatan}</span>
          </div>
          <Link to={`/reports/${report.id}`}>
            <p className="font-display font-bold text-base sm:text-lg text-navy-900 leading-snug line-clamp-2 group-hover:text-forest-700 transition-colors">
              {report.description}
            </p>
          </Link>
        </div>
      </div>

      <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span>{formatDateWIB(report.createdAt)}</span>
        </span>

        <Link
          to={`/reports/${report.id}`}
          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-xl bg-forest-50 text-forest-700 font-semibold hover:bg-forest-600 hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/40"
        >
          <span>Lihat Detail</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
