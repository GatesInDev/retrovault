'use client';

import React, { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'default' | 'ghost' | 'outline' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  default:
    'bg-[#00e8d8] text-[#07070f] font-semibold hover:bg-[#22ede0] active:bg-[#00c8ba] focus-visible:ring-[#00e8d8]/50 shadow-[0_0_16px_rgba(0,232,216,0.35)] hover:shadow-[0_0_24px_rgba(0,232,216,0.55)]',
  ghost:
    'bg-transparent text-zinc-400 hover:bg-[rgba(80,80,160,0.12)] hover:text-zinc-100 active:bg-[rgba(80,80,160,0.2)]',
  outline:
    'bg-transparent border border-[rgba(80,80,160,0.3)] text-zinc-400 hover:border-[rgba(0,232,216,0.35)] hover:text-zinc-100 hover:bg-[rgba(0,232,216,0.05)]',
  destructive:
    'bg-[#f02275] text-white hover:bg-[#f04080] active:bg-[#c01860] focus-visible:ring-[#f02275]/50 shadow-[0_0_16px_rgba(240,34,117,0.3)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm:   'h-7 px-3 text-xs gap-1.5',
  md:   'h-9 px-4 text-sm gap-2',
  lg:   'h-11 px-6 text-base gap-2.5',
  icon: 'h-9 w-9 p-0',
};

export function Button({
  variant = 'default',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      {...props}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium',
        'transition-all duration-150 cursor-pointer',
        'active:scale-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
        'disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />
      ) : (
        leftIcon
      )}
      {children && size !== 'icon' && <span>{children}</span>}
      {!isLoading && rightIcon}
    </button>
  );
}
