import logoImage from '../assets/logo.jpeg';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  invert?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

export function Logo({ size = 'sm', showText = true, subtitle, invert = false }: LogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src={logoImage}
        alt="Logo LaporSampah"
        className={`${SIZE_CLASSES[size]} rounded-md object-cover border ${
          invert ? 'border-surface/30' : 'border-outline-variant'
        } bg-surface shadow-sm shrink-0`}
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-title text-[18px] sm:text-[20px] font-bold tracking-tight ${
              invert ? 'text-on-primary' : 'text-on-surface'
            }`}
            data-design-text-token="title-lg"
          >
            Lapor<span className={invert ? 'text-primary-container' : 'text-primary'}>Sampah</span>
          </span>
          {subtitle && (
            <span
              className={`font-body text-[11px] font-medium ${
                invert ? 'text-on-primary/80' : 'text-on-surface-variant'
              }`}
              data-design-text-token="label-md"
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
