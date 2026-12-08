import { Button } from './ui/Button';

export function LoadingState({ message = 'Memuat data…', cards = 3 }: { message?: string; cards?: number }) {
  return (
    <div className="flex flex-col gap-5 animate-fade-in" aria-busy="true">
      <div className="flex items-center justify-center gap-3 py-4 text-on-surface-variant">
        <span
          className="w-5 h-5 border-[2.5px] border-primary border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
        <span className="font-body text-body-md font-medium" data-design-text-token="body-md">
          {message}
        </span>
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: cards }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-card"
            >
              <div className="aspect-[16/10] skeleton-shimmer" />
              <div className="p-5 flex flex-col gap-3">
                <div className="h-4 w-3/4 rounded-sm skeleton-shimmer" />
                <div className="h-4 w-1/2 rounded-sm skeleton-shimmer" />
                <div className="h-10 w-full rounded-md skeleton-shimmer mt-2" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EmptyState({
  title = 'Belum ada laporan sampah.',
  description = 'Laporan yang telah diverifikasi admin akan tampil di halaman ini.',
  icon = 'inbox',
  action,
}: {
  title?: string;
  description?: string;
  icon?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="animate-fade-up bg-surface border border-outline-variant rounded-lg p-8 md:p-12 text-center flex flex-col items-center gap-4 shadow-card">
      <div className="w-16 h-16 rounded-full bg-primary-container/60 text-primary flex items-center justify-center">
        <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
          {title}
        </h2>
        <p
          className="font-body text-body-md text-on-surface-variant max-w-md text-pretty"
          data-design-text-token="body-md"
        >
          {description}
        </p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}

export function ErrorState({
  message = 'Terjadi kesalahan. Silakan coba lagi.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <section
      role="alert"
      className="animate-fade-up bg-surface border border-error/40 rounded-lg p-8 text-center flex flex-col items-center gap-4 shadow-card"
    >
      <div className="w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          error
        </span>
      </div>
      <p className="font-body text-body-lg font-semibold text-on-surface max-w-md" data-design-text-token="body-lg">
        {message}
      </p>
      {onRetry && (
        <Button variant="primary" size="md" icon="refresh" onClick={onRetry}>
          Coba Lagi
        </Button>
      )}
    </section>
  );
}
