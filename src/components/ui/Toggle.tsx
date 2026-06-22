'use client';

import React, { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
}

export function Toggle({ label, description, className, checked, onChange, id, ...props }: ToggleProps) {
  return (
    <label
      htmlFor={id}
      className={cn('flex items-center gap-3 cursor-pointer group', className)}
    >
      <div className="relative flex-shrink-0">
        <input
          {...props}
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div
          className={cn(
            'w-10 h-5 rounded-full border transition-colors duration-200',
            'border-zinc-700 bg-zinc-800',
            'peer-checked:bg-blue-600 peer-checked:border-blue-600',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-zinc-950'
          )}
        />
        <div
          className={cn(
            'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-zinc-500 shadow transition-all duration-200',
            'peer-checked:translate-x-5 peer-checked:bg-white'
          )}
        />
      </div>
      {(label || description) && (
        <div className="flex flex-col">
          {label && <span className="text-sm text-zinc-200 group-hover:text-white transition-colors">{label}</span>}
          {description && <span className="text-xs text-zinc-500">{description}</span>}
        </div>
      )}
    </label>
  );
}
