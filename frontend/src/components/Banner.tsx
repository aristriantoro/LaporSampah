import React from 'react';

type BannerVariant = 'success' | 'error' | 'warning' | 'info';

interface BannerProps {
  variant: BannerVariant;
  children: React.ReactNode;
  className?: string;
}

const BANNER_STYLE: Record<
  BannerVariant,
  { classes: string; icon: string; role: 'status' | 'alert' }
> = {
  success: {
    classes: 'bg-success-container text-on-success-container',
    icon: 'check_circle',
    role: 'status',
  },
  error: {
    classes: 'bg-error-container text-on-error-container',
    icon: 'error',
    role: 'alert',
  },
  warning: {
    classes: 'bg-warning-container text-on-warning-container',
    icon: 'warning',
    role: 'alert',
  },
  info: {
    classes: 'bg-primary-container text-on-primary-container',
    icon: 'info',
    role: 'status',
  },
};

export function Banner({ variant, children, className = '' }: BannerProps) {
  const cfg = BANNER_STYLE[variant];
  return (
    <div
      role={cfg.role}
      className={`flex items-start gap-gutter-md p-gutter-md rounded-md ${cfg.classes} ${className}`}
    >
      <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
        {cfg.icon}
      </span>
      <div className="font-body text-body-md font-semibold flex-1" data-design-text-token="body-md">
        {children}
      </div>
    </div>
  );
}
