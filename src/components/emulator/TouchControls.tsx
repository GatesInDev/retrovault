'use client';

import React, { useCallback, TouchEvent } from 'react';
import { cn } from '@/lib/utils/cn';

interface TouchAction {
  label: string;
  action: string;
}

interface TouchControlsProps {
  onButtonDown: (action: string) => void;
  onButtonUp: (action: string) => void;
  className?: string;
}

function DPad({ onDown, onUp }: { onDown: (a: string) => void; onUp: (a: string) => void }) {
  const btn = (action: string, label: string, className: string) => (
    <button
      aria-label={label}
      className={cn(
        'flex items-center justify-center bg-white/10 active:bg-white/20',
        'rounded-md border border-white/10 text-white text-xs font-bold select-none',
        'touch-manipulation',
        className
      )}
      onTouchStart={(e) => { e.preventDefault(); onDown(action); }}
      onTouchEnd={(e) => { e.preventDefault(); onUp(action); }}
    >
      {label}
    </button>
  );

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-0.5 w-28 h-28">
      <div />
      {btn('up', '▲', 'col-start-2 row-start-1')}
      <div />
      {btn('left', '◀', 'col-start-1 row-start-2')}
      <div className="col-start-2 row-start-2 rounded-full bg-white/5 border border-white/10" />
      {btn('right', '▶', 'col-start-3 row-start-2')}
      <div />
      {btn('down', '▼', 'col-start-2 row-start-3')}
      <div />
    </div>
  );
}

function ActionButtons({ onDown, onUp }: { onDown: (a: string) => void; onUp: (a: string) => void }) {
  const buttons: { action: string; label: string; color: string }[] = [
    { action: 'x', label: 'X', color: 'bg-indigo-500/20 border-indigo-400/30 text-indigo-300' },
    { action: 'y', label: 'Y', color: 'bg-yellow-500/20 border-yellow-400/30 text-yellow-300' },
    { action: 'b', label: 'B', color: 'bg-red-500/20 border-red-400/30 text-red-300' },
    { action: 'a', label: 'A', color: 'bg-green-500/20 border-green-400/30 text-green-300' },
  ];

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-0.5 w-28 h-28">
      {/* X top-center */}
      <div />
      <button
        aria-label="X"
        className={cn('flex items-center justify-center rounded-full border text-xs font-bold touch-manipulation', buttons[0].color)}
        onTouchStart={(e) => { e.preventDefault(); onDown('x'); }}
        onTouchEnd={(e) => { e.preventDefault(); onUp('x'); }}
      >X</button>
      <div />
      {/* Y left, A right */}
      <button
        aria-label="Y"
        className={cn('flex items-center justify-center rounded-full border text-xs font-bold touch-manipulation', buttons[1].color)}
        onTouchStart={(e) => { e.preventDefault(); onDown('y'); }}
        onTouchEnd={(e) => { e.preventDefault(); onUp('y'); }}
      >Y</button>
      <div />
      <button
        aria-label="A"
        className={cn('flex items-center justify-center rounded-full border text-xs font-bold touch-manipulation', buttons[3].color)}
        onTouchStart={(e) => { e.preventDefault(); onDown('a'); }}
        onTouchEnd={(e) => { e.preventDefault(); onUp('a'); }}
      >A</button>
      {/* B bottom-center */}
      <div />
      <button
        aria-label="B"
        className={cn('flex items-center justify-center rounded-full border text-xs font-bold touch-manipulation', buttons[2].color)}
        onTouchStart={(e) => { e.preventDefault(); onDown('b'); }}
        onTouchEnd={(e) => { e.preventDefault(); onUp('b'); }}
      >B</button>
      <div />
    </div>
  );
}

export function TouchControls({ onButtonDown, onButtonUp, className }: TouchControlsProps) {
  return (
    <div
      className={cn(
        'absolute inset-0 pointer-events-none',
        'flex items-end justify-between px-6 pb-6',
        'md:hidden', // only visible on mobile
        className
      )}
    >
      {/* D-Pad */}
      <div className="pointer-events-auto">
        <DPad onDown={onButtonDown} onUp={onButtonUp} />
      </div>

      {/* Start / Select */}
      <div className="flex flex-col gap-2 pointer-events-auto mb-8">
        {(['select', 'start'] as const).map((action) => (
          <button
            key={action}
            aria-label={action}
            className={cn(
              'px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider',
              'bg-white/10 border border-white/10 text-white/80',
              'active:bg-white/20 touch-manipulation'
            )}
            onTouchStart={(e) => { e.preventDefault(); onButtonDown(action); }}
            onTouchEnd={(e) => { e.preventDefault(); onButtonUp(action); }}
          >
            {action}
          </button>
        ))}
      </div>

      {/* Action buttons */}
      <div className="pointer-events-auto">
        <ActionButtons onDown={onButtonDown} onUp={onButtonUp} />
      </div>
    </div>
  );
}
