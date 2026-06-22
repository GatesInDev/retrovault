'use client';

import React, { useCallback, useRef } from 'react';
import { cn } from '@/lib/utils/cn';

interface TouchControlsProps {
  onButtonDown: (action: string) => void;
  onButtonUp: (action: string) => void;
  className?: string;
}

function DPad({ onDown, onUp }: { onDown: (a: string) => void; onUp: (a: string) => void }) {
  const makeHandler = (action: string) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); onDown(action); },
    onTouchEnd:   (e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
    onTouchCancel:(e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
  });

  const dirBtn = (action: string, label: string, extra: string) => (
    <button
      aria-label={action}
      className={cn(
        'flex items-center justify-center',
        'bg-white/10 active:bg-white/25 border border-white/15',
        'text-white/70 text-sm font-bold select-none touch-manipulation',
        'transition-colors duration-75',
        extra
      )}
      {...makeHandler(action)}
    >
      {label}
    </button>
  );

  return (
    <div className="relative w-36 h-36 flex-shrink-0">
      {/* Cross shape using grid */}
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full gap-1">
        <div />
        {dirBtn('up', '▲', 'row-start-1 col-start-2 rounded-t-xl')}
        <div />
        {dirBtn('left', '◀', 'row-start-2 col-start-1 rounded-l-xl')}
        {/* Center circle */}
        <div className="row-start-2 col-start-2 rounded-full bg-white/5 border border-white/10" />
        {dirBtn('right', '▶', 'row-start-2 col-start-3 rounded-r-xl')}
        <div />
        {dirBtn('down', '▼', 'row-start-3 col-start-2 rounded-b-xl')}
        <div />
      </div>
    </div>
  );
}

function ActionButtons({ onDown, onUp }: { onDown: (a: string) => void; onUp: (a: string) => void }) {
  const makeHandler = (action: string) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); onDown(action); },
    onTouchEnd:   (e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
    onTouchCancel:(e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
  });

  const btn = (action: string, label: string, color: string, extra: string) => (
    <button
      aria-label={label}
      className={cn(
        'flex items-center justify-center rounded-full',
        'text-sm font-bold select-none touch-manipulation',
        'border transition-colors duration-75 active:brightness-125',
        color,
        extra
      )}
      {...makeHandler(action)}
    >
      {label}
    </button>
  );

  return (
    <div className="relative w-36 h-36 flex-shrink-0">
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full gap-1">
        <div />
        {btn('x', 'X', 'bg-indigo-500/25 border-indigo-400/40 text-indigo-300', 'row-start-1 col-start-2')}
        <div />
        {btn('y', 'Y', 'bg-yellow-500/25 border-yellow-400/40 text-yellow-300', 'row-start-2 col-start-1')}
        <div />
        {btn('a', 'A', 'bg-green-500/25 border-green-400/40 text-green-300', 'row-start-2 col-start-3')}
        <div />
        {btn('b', 'B', 'bg-red-500/25 border-red-400/40 text-red-300', 'row-start-3 col-start-2')}
        <div />
      </div>
    </div>
  );
}

function SystemButtons({ onDown, onUp }: { onDown: (a: string) => void; onUp: (a: string) => void }) {
  const makeHandler = (action: string) => ({
    onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); onDown(action); },
    onTouchEnd:   (e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
    onTouchCancel:(e: React.TouchEvent) => { e.preventDefault(); onUp(action); },
  });

  return (
    <div className="flex gap-5 items-center">
      {(['select', 'start'] as const).map((action) => (
        <button
          key={action}
          aria-label={action}
          className={cn(
            'px-5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-widest',
            'bg-white/8 border border-white/15 text-white/60',
            'active:bg-white/20 touch-manipulation transition-colors duration-75'
          )}
          {...makeHandler(action)}
        >
          {action}
        </button>
      ))}
    </div>
  );
}

export function TouchControls({ onButtonDown, onButtonUp, className }: TouchControlsProps) {
  return (
    <div
      className={cn(
        'w-full flex flex-col items-center gap-3 py-3 px-4',
        'bg-zinc-950/90 select-none',
        className
      )}
    >
      {/* Main row: D-pad | System buttons | ABXY */}
      <div className="flex items-center justify-between w-full max-w-sm">
        <DPad onDown={onButtonDown} onUp={onButtonUp} />
        <SystemButtons onDown={onButtonDown} onUp={onButtonUp} />
        <ActionButtons onDown={onButtonDown} onUp={onButtonUp} />
      </div>
    </div>
  );
}
