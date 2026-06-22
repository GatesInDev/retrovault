'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { useFPS } from '@/hooks/useFPS';

interface FPSCounterProps {
  className?: string;
}

export function FPSCounter({ className }: FPSCounterProps) {
  const fps = useFPS();

  const color =
    fps >= 55 ? 'text-green-400' :
    fps >= 30 ? 'text-yellow-400' :
    fps > 0   ? 'text-red-400' :
                'text-zinc-600';

  const dotColor =
    fps >= 55 ? 'bg-green-400' :
    fps >= 30 ? 'bg-yellow-400' :
    fps > 0   ? 'bg-red-400' :
                'bg-zinc-700';

  return (
    <div
      aria-label={`${fps} frames per second`}
      className={cn(
        'flex items-center gap-1.5 px-2 py-0.5 rounded-md',
        'bg-zinc-900 border border-zinc-800',
        'transition-colors duration-300',
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full flex-shrink-0 transition-colors duration-300',
          dotColor,
          fps > 0 && 'animate-pulse-dot'
        )}
      />
      <span className={cn('font-mono text-xs font-semibold tabular-nums w-5 text-right transition-colors duration-300', color)}>
        {fps > 0 ? fps : '—'}
      </span>
      <span className="text-xs text-zinc-600">fps</span>
    </div>
  );
}
