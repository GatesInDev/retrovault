'use client';

import React, { RefObject } from 'react';
import { Loader2, AlertCircle, Pause } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { EmulatorStatus } from '@/types/emulator';

interface EmulatorScreenProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  status: EmulatorStatus;
  consoleId?: string | null;
  className?: string;
}

// Aspect ratios by console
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
        'relative w-full flex items-center justify-center bg-black rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Canvas wrapper — enforces aspect ratio */}
      <div
        className="relative"
        style={{ aspectRatio, maxHeight: '100%', maxWidth: '100%' }}
      >
        <canvas
          ref={canvasRef}
          className={cn(
            'block w-full h-full',
            'image-rendering-pixelated',
            status !== 'running' && 'opacity-60'
          )}
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Loading overlay */}
        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 gap-3">
            <Loader2 size={32} className="animate-spin text-blue-400" />
            <p className="text-sm text-zinc-400">Loading ROM&hellip;</p>
          </div>
        )}

        {/* Paused overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 gap-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Pause size={24} className="text-white" />
            </div>
            <p className="text-sm font-medium text-white/80">Paused</p>
          </div>
        )}

        {/* Idle overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 gap-3">
            <p className="text-zinc-600 text-sm">No game loaded</p>
          </div>
        )}

        {/* Error overlay */}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15">
              <AlertCircle size={28} className="text-red-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-red-400">Emulator Error</p>
              <p className="text-xs text-zinc-500 mt-1">Could not load the ROM</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
