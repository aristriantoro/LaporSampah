import logoImage from '../assets/logo.jpeg';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
};

export function Logo({ size = 'sm', showText = true, subtitle }: LogoProps) {
  return (
    <div className="inline-flex items-center gap-gutter-sm">
      <img
        src={logoImage}
        alt="Logo LaporSampah"
        className={`${SIZE_CLASSES[size]} rounded-md object-cover border border-outline-variant bg-surface shrink-0`}
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className="font-title text-title-lg text-on-surface tracking-tight"
            data-design-text-token="title-lg"
          >
            LaporSampah
          </span>
          {subtitle && (
            <span
              className="font-body text-label-md text-on-surface-variant"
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
