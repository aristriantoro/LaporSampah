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
    classes: 'bg-success-container/80 text-on-success-container border border-success/25',
    icon: 'check_circle',
    role: 'status',
  },
  error: {
    classes: 'bg-error-container/80 text-on-error-container border border-error/25',
    icon: 'error',
    role: 'alert',
  },
  warning: {
    classes: 'bg-warning-container/80 text-on-warning-container border border-orange-accent/25',
    icon: 'warning',
    role: 'alert',
  },
  info: {
    classes: 'bg-primary-container/80 text-on-primary-container border border-primary/20',
    icon: 'info',
    role: 'status',
  },
};

export function Banner({ variant, children, className = '' }: BannerProps) {
  const cfg = BANNER_STYLE[variant];
  return (
    <div
      role={cfg.role}
      className={`animate-fade-in flex items-start gap-3 p-3.5 rounded-md ${cfg.classes} ${className}`}
    >
      <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
        {cfg.icon}
      </span>
      <div className="font-body text-body-md font-medium flex-1 leading-relaxed" data-design-text-token="body-md">
        {children}
      </div>
    </div>
  );
}
