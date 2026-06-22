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
        'relative w-full flex items-center justify-center overflow-hidden scanlines crt-vignette',
        'rounded-t-lg',
        className
      )}
      style={{
        background: '#000',
        boxShadow: 'inset 0 0 0 1px rgba(0,232,216,0.12)',
      }}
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
            status === 'running' ? 'opacity-100' : 'opacity-45'
          )}
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Loading overlay */}
        {status === 'loading' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 animate-fade-in"
            style={{ background: 'rgba(7,7,15,0.92)' }}>
            <div className="relative h-12 w-12">
              <div className="absolute inset-0 rounded-full" style={{ border: '1px solid rgba(0,232,216,0.12)' }} />
              <div
                className="absolute inset-0 rounded-full animate-spin"
                style={{ border: '2px solid transparent', borderTopColor: '#00e8d8', borderRightColor: 'rgba(0,232,216,0.3)' }}
              />
              <div
                className="absolute inset-[6px] rounded-full animate-spin"
                style={{ border: '1px solid transparent', borderTopColor: '#f02275', animationDuration: '0.8s', animationDirection: 'reverse' }}
              />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-mono" style={{ color: '#00e8d8' }}>LOADING ROM</p>
              <p className="text-xs font-mono" style={{ color: 'var(--muted)' }}>initialising emulator&hellip;</p>
            </div>
          </div>
        )}

        {/* Paused overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 animate-fade-in"
            style={{ background: 'rgba(7,7,15,0.65)', backdropFilter: 'blur(2px)' }}>
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full animate-scale-in"
              style={{
                background: 'rgba(0,232,216,0.08)',
                border: '1px solid rgba(0,232,216,0.2)',
                boxShadow: '0 0 20px rgba(0,232,216,0.15)',
              }}
            >
              <Pause size={26} style={{ color: '#00e8d8' }} />
            </div>
            <p className="text-sm font-mono tracking-widest" style={{ color: 'rgba(0,232,216,0.7)' }}>PAUSED</p>
          </div>
        )}

        {/* Idle overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 animate-fade-in"
            style={{ background: '#07070f' }}>
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{
                background: 'rgba(0,232,216,0.06)',
                border: '1px solid rgba(0,232,216,0.15)',
              }}
            >
              <Play size={22} className="translate-x-0.5" style={{ color: 'rgba(0,232,216,0.4)' }} />
            </div>
            <p className="text-sm font-mono tracking-widest" style={{ color: 'var(--muted)' }}>NO GAME LOADED</p>
          </div>
        )}

        {/* Error overlay */}
        {status === 'error' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 animate-fade-in"
            style={{ background: 'rgba(7,7,15,0.95)' }}>
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full animate-scale-in"
              style={{
                background: 'rgba(240,34,117,0.08)',
                border: '1px solid rgba(240,34,117,0.2)',
                boxShadow: '0 0 20px rgba(240,34,117,0.15)',
              }}
            >
              <AlertCircle size={28} style={{ color: '#f02275' }} />
            </div>
            <div className="text-center">
              <p className="text-sm font-mono" style={{ color: '#f02275' }}>EMULATOR ERROR</p>
              <p className="text-xs font-mono mt-1" style={{ color: 'var(--muted)' }}>could not load the ROM</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
