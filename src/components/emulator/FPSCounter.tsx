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

  return (
    <div
      aria-label={`${fps} frames per second`}
      className={cn(
        'flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900/80 backdrop-blur-sm border border-zinc-800',
        className
      )}
    >
      <span className={cn('font-mono text-xs font-semibold tabular-nums w-6 text-right', color)}>
        {fps > 0 ? fps : '—'}
      </span>
      <span className="text-xs text-zinc-600">fps</span>
    </div>
  );
}
