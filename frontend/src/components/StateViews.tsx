export function LoadingState({ message = 'Memuat data…', cards = 3 }: { message?: string; cards?: number }) {
  return (
    <div className="flex flex-col gap-gutter-lg" aria-busy="true">
      <div className="flex items-center justify-center gap-gutter-md py-gutter-md text-on-surface-variant">
        <span
          className="w-6 h-6 border-[3px] border-primary border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
        <span className="font-body text-body-md font-medium" data-design-text-token="body-md">
          {message}
        </span>
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {Array.from({ length: cards }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface border border-outline-variant rounded-lg overflow-hidden shadow-sm"
            >
              <div className="aspect-[16/10] skeleton-shimmer" />
              <div className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="h-4 w-3/4 rounded-sm skeleton-shimmer" />
                <div className="h-4 w-1/2 rounded-sm skeleton-shimmer" />
                <div className="h-10 w-full rounded-md skeleton-shimmer mt-gutter-sm" />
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
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="bg-surface border border-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md shadow-[0_2px_8px_rgba(18,38,58,0.04)]">
      <div className="w-16 h-16 rounded-full bg-neutral-container text-on-neutral-container flex items-center justify-center">
        <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
          inbox
        </span>
      </div>
      <h2 className="font-title text-title-lg text-on-surface" data-design-text-token="title-lg">
        {title}
      </h2>
      <p
        className="font-body text-body-md text-on-surface-variant max-w-md text-pretty"
        data-design-text-token="body-md"
      >
        {description}
      </p>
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
      className="bg-surface border border-error rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
    >
      <div className="w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          error
        </span>
      </div>
      <p className="font-body text-body-lg font-semibold text-on-surface" data-design-text-token="body-lg">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-gutter-sm h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold transition-colors duration-state-change hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            refresh
          </span>
          <span>Coba Lagi</span>
        </button>
      )}
    </section>
  );
}
