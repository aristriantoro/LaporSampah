import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: string;
  iconRight?: string;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary shadow-sm hover:bg-primary-dark active:scale-[0.99] focus-visible:ring-primary/35 disabled:bg-neutral-container disabled:text-on-neutral-container disabled:shadow-none',
  secondary:
    'bg-surface border border-outline-variant text-primary hover:bg-primary-container/60 hover:border-primary/40 active:scale-[0.99] focus-visible:ring-primary/30 disabled:bg-neutral-container disabled:text-on-neutral-container disabled:border-outline-variant',
  danger:
    'bg-error text-on-error shadow-sm hover:bg-on-error-container active:scale-[0.99] focus-visible:ring-error/35 disabled:bg-neutral-container disabled:text-on-neutral-container',
  success:
    'bg-success text-on-success shadow-sm hover:bg-on-success-container active:scale-[0.99] focus-visible:ring-success/35 disabled:bg-neutral-container disabled:text-on-neutral-container',
  ghost:
    'bg-transparent text-on-surface-variant hover:bg-background hover:text-on-surface focus-visible:ring-primary/25 disabled:opacity-50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-[38px] px-3 text-label-md rounded-sm gap-1.5',
  md: 'h-[44px] px-4 text-body-md rounded-md gap-2',
  lg: 'h-[48px] px-6 text-body-lg rounded-md gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-label font-semibold transition-all duration-state-change focus-visible:outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0"
          aria-hidden="true"
        />
      ) : icon ? (
        <span className="material-symbols-outlined text-[19px] shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
      {!loading && iconRight && (
        <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
          {iconRight}
        </span>
      )}
    </button>
  );
}
