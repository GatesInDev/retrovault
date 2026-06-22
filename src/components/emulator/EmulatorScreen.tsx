'use client';

import React, { RefObject } from 'react';
import { Loader2, AlertCircle, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { EmulatorStatus } from '@/types/emulator';

interface EmulatorScreenProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  status: EmulatorStatus;
  consoleId?: string | null;
  className?: string;
}

const ASPECT_RATIOS: Record<string, string> = {
  nes:     '256/240',
  snes:    '256/224',
  gb:      '160/144',
  gbc:     '160/144',
  gba:     '240/160',
  sms:     '256/192',
  genesis: '320/224',
  nds:     '256/384',
  ps1:     '4/3',
};

export function EmulatorScreen({ canvasRef, status, consoleId, className }: EmulatorScreenProps) {
  const aspectRatio = consoleId ? (ASPECT_RATIOS[consoleId] ?? '4/3') : '4/3';

  return (
    <div
      className={cn(
        'relative w-full flex items-center justify-center bg-black rounded-t-lg overflow-hidden',
        'ring-1 ring-zinc-800',
        className
      )}
    >
      <div
        className="relative w-full"
        style={{ aspectRatio, maxHeight: '100%', maxWidth: '100%' }}
      >
        <canvas
          ref={canvasRef}
          className={cn(
            'block w-full h-full',
            'transition-opacity duration-300',
            status === 'running' ? 'opacity-100' : 'opacity-50'
          )}
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Loading overlay */}
        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 gap-4 animate-fade-in">
            <div className="relative">
              <div className="h-12 w-12 rounded-full border-2 border-zinc-800" />
              <div className="absolute inset-0 h-12 w-12 rounded-full border-2 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-medium text-zinc-300">Loading ROM</p>
              <p className="text-xs text-zinc-600">Preparing emulator&hellip;</p>
            </div>
          </div>
        )}

        {/* Paused overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] gap-3 animate-fade-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 animate-scale-in">
              <Pause size={26} className="text-white" />
            </div>
            <p className="text-sm font-medium text-white/70 tracking-wide">Paused</p>
          </div>
        )}

        {/* Idle overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 gap-4 animate-fade-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 ring-1 ring-zinc-800">
              <Play size={22} className="text-zinc-600 translate-x-0.5" />
            </div>
            <p className="text-zinc-600 text-sm">No game loaded</p>
          </div>
        )}

        {/* Error overlay */}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 gap-4 animate-fade-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 ring-1 ring-red-500/20 animate-scale-in">
              <AlertCircle size={28} className="text-red-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-red-400">Emulator Error</p>
              <p className="text-xs text-zinc-600 mt-1">Could not load the ROM</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
