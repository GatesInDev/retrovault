import React, { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface CardRootProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export function CardRoot({ className, children, hover = false, ...props }: CardRootProps) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-lg border border-zinc-800 bg-zinc-900 shadow-sm',
        hover && 'transition-all duration-150 hover:border-zinc-700 hover:shadow-md hover:-translate-y-0.5 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div {...props} className={cn('px-5 pt-5 pb-3', className)}>
      {children}
    </div>
  );
}

interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardBody({ className, children, ...props }: CardBodyProps) {
  return (
    <div {...props} className={cn('px-5 py-3', className)}>
      {children}
    </div>
  );
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div {...props} className={cn('px-5 pt-3 pb-5 border-t border-zinc-800', className)}>
      {children}
    </div>
  );
}
