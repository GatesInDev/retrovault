import React, { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[rgba(0,232,216,0.08)] text-[#00e8d8] border-[rgba(0,232,216,0.22)]',
  success: 'bg-[rgba(34,255,136,0.08)] text-[#22ff88] border-[rgba(34,255,136,0.22)]',
  warning: 'bg-[rgba(240,168,0,0.08)] text-[#f0a800] border-[rgba(240,168,0,0.22)]',
  error:   'bg-[rgba(240,34,117,0.08)] text-[#f02275] border-[rgba(240,34,117,0.22)]',
};

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-mono font-medium tracking-wide',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
