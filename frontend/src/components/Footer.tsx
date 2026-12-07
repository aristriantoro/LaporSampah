export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface py-gutter-xl px-page-margin mt-auto">
      <div className="max-w-[1280px] mx-auto flex flex-col items-center text-center gap-gutter-xs">
        <p
          className="font-body text-body-md text-on-surface-variant text-pretty"
          data-design-text-token="body-md"
        >
          Prototipe akademik. Bukan sistem resmi Pemerintah Kota Bandar Lampung atau Dinas Lingkungan Hidup.
        </p>
        <p
          className="font-label text-label-md text-on-surface-variant"
          data-design-text-token="label-md"
        >
          LaporSampah — Wilayah Layanan: Kota Bandar Lampung
        </p>
      </div>
    </footer>
  );
}
