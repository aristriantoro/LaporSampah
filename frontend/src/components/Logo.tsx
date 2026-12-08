interface LogoProps {
  variant?: 'icon' | 'full';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  invert?: boolean;
  className?: string;
}

const ICON_SIZE_CLASSES = {
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-14 h-14',
};

const FULL_SIZE_CLASSES = {
  sm: 'w-28 h-auto',
  md: 'w-40 h-auto',
  lg: 'w-52 h-auto',
};

export function Logo({
  variant = 'icon',
  size = 'md',
  showText = true,
  subtitle = 'Laporkan • Bersihkan • Kota Lebih Sehat',
  invert = false,
  className = '',
}: LogoProps) {
  if (variant === 'full') {
    return (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <picture>
          <source srcSet="/images/logo-full.webp" type="image/webp" />
          <img
            src="/images/logo-full.png"
            alt="Logo LaporSampah"
            width={512}
            height={512}
            loading="eager"
            className={`${FULL_SIZE_CLASSES[size]} object-contain drop-shadow-sm`}
          />
        </picture>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${ICON_SIZE_CLASSES[size]} rounded-2xl flex items-center justify-center p-1 shrink-0 transition-transform group-hover:scale-105 ${
          invert
            ? 'bg-white/95 border border-white/20 shadow-sm'
            : 'bg-gradient-to-br from-forest-50 to-forest-100 border border-forest-200/80 shadow-sm'
        }`}
      >
        <picture className="w-full h-full flex items-center justify-center">
          <source srcSet="/images/logo-icon.webp" type="image/webp" />
          <img
            src="/images/logo-icon.png"
            alt="Logo LaporSampah"
            width={256}
            height={256}
            loading="eager"
            className="w-full h-full object-contain"
          />
        </picture>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center font-display font-extrabold text-lg sm:text-xl tracking-tight">
            <span className={invert ? 'text-white' : 'text-navy-900'}>Lapor</span>
            <span className={invert ? 'text-fresh-400' : 'text-forest-600'}>Sampah</span>
          </div>
          {subtitle && (
            <span
              className={`text-[11px] font-medium mt-1 tracking-wide ${
                invert ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
