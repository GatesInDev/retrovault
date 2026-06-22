'use client';

import React, { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  showValue?: boolean;
  formatValue?: (v: number) => string;
}

export function Slider({ label, showValue = true, formatValue, className, ...props }: SliderProps) {
  const value = Number(props.value ?? props.defaultValue ?? 0);
  const min = Number(props.min ?? 0);
  const max = Number(props.max ?? 100);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const displayValue = formatValue ? formatValue(value) : String(value);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs text-zinc-400">{label}</span>}
          {showValue && <span className="text-xs text-zinc-300 font-mono">{displayValue}</span>}
        </div>
      )}
      <div className="relative h-4 flex items-center">
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-blue-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          {...props}
          type="range"
          className={cn(
            'relative w-full h-1.5 appearance-none bg-transparent cursor-pointer',
            '[&::-webkit-slider-thumb]:appearance-none',
            '[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4',
            '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white',
            '[&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:border-0',
            '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-100',
            '[&::-webkit-slider-thumb]:hover:scale-110',
            '[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4',
            '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white',
            '[&::-moz-range-thumb]:border-0'
          )}
        />
      </div>
    </div>
  );
}
