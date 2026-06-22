'use client';

import React, { useRef, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Upload } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { COLOR_MAP } from '@/lib/constants';
import { useLibrary } from '@/hooks/useLibrary';
import { useEmulatorStore } from '@/stores/emulatorStore';
import type { ConsoleInfo } from '@/types/emulator';

interface ConsoleCardProps {
  console: ConsoleInfo;
}

export function ConsoleCard({ console: info }: ConsoleCardProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addROMFile } = useLibrary();
  const setCurrentROM = useEmulatorStore((s) => s.setCurrentROM);
  const colors = COLOR_MAP[info.color] ?? COLOR_MAP['blue'];
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [glitching, setGlitching] = useState(false);

  const handleCardClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    if (!glitching) {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 450);
    }
  }, [glitching]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      setLoading(true);
      try {
        const romId = await addROMFile(file, info.id);
        setCurrentROM(info.id, romId, file.name);
        router.push(`/play?consoleId=${info.id}&romId=${romId}`);
      } catch (err) {
        console.error('[ConsoleCard] Failed to add ROM:', err);
        setLoading(false);
      }
    },
    [addROMFile, info.id, router, setCurrentROM]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = '';
      await processFile(file);
    },
    [processFile]
  );

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const active = isHovered || isDragOver;

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Load ${info.name} game`}
        aria-busy={loading}
        onClick={handleCardClick}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(); }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'group relative flex flex-col rounded-xl overflow-hidden cursor-pointer select-none scanlines',
          'transition-all duration-300 ease-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e8d8]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070f]',
          glitching && 'animate-glitch',
          loading && 'opacity-55 pointer-events-none',
          isDragOver && 'scale-[1.015]'
        )}
        style={{
          background: '#0c0c18',
          boxShadow: active
            ? `0 0 0 1px ${colors.neon}50, 0 0 28px ${colors.glow}, 0 12px 40px rgba(0,0,0,0.7)`
            : '0 0 0 1px rgba(80,80,160,0.2), 0 4px 20px rgba(0,0,0,0.5)',
          transform: active ? 'translateY(-3px)' : 'translateY(0)',
        }}
      >
        {/* Top neon gradient bar — unique per console */}
        <div
          className="h-[2px] w-full flex-shrink-0"
          style={{ background: `linear-gradient(90deg, transparent 0%, ${colors.neon} 40%, ${colors.neon} 60%, transparent 100%)` }}
        />

        {/* Body */}
        <div className="flex flex-col gap-3 p-5 relative z-10">
          {/* Console ID + action icon */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              {/* Terminal-style console identifier */}
              <div
                className="text-[10px] font-mono font-medium tracking-[0.18em] uppercase mb-2"
                style={{ color: colors.neon, opacity: 0.75 }}
              >
                {info.id}
              </div>
              <h3 className="font-semibold text-zinc-100 tracking-tight truncate">{info.name}</h3>
              <p className="text-xs mt-0.5 font-mono" style={{ color: 'var(--muted)' }}>
                {info.manufacturer} · {info.year}
              </p>
            </div>

            {/* Action icon — fades in on hover */}
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ml-3',
                'transition-all duration-300',
                active ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              )}
              style={{
                background: `${colors.neon}18`,
                boxShadow: `0 0 12px ${colors.glow}`,
              }}
            >
              {loading
                ? <Upload size={13} className="animate-bounce-subtle" style={{ color: colors.neon }} />
                : <Play size={13} className="translate-x-px" style={{ color: colors.neon }} />
              }
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-zinc-500">{info.description}</p>

          {/* Extension badges */}
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {info.extensions.map((ext) => (
              <span
                key={ext}
                className="px-2 py-0.5 rounded text-[10px] font-mono font-medium"
                style={{
                  color: colors.neon,
                  background: `${colors.neon}10`,
                  border: `1px solid ${colors.neon}28`,
                  letterSpacing: '0.05em',
                }}
              >
                {ext}
              </span>
            ))}
          </div>
        </div>

        {/* Drag overlay */}
        {isDragOver && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl z-20 animate-fade-in"
            style={{ background: 'rgba(7,7,15,0.88)', backdropFilter: 'blur(4px)' }}>
            <div className="flex flex-col items-center gap-2">
              <Upload size={22} className="animate-bounce-subtle" style={{ color: colors.neon }} />
              <span className="text-[11px] font-mono tracking-widest uppercase" style={{ color: colors.neon }}>
                Drop to load
              </span>
            </div>
          </div>
        )}

        {/* Inner radial glow on hover */}
        <div
          className="absolute inset-0 pointer-events-none rounded-xl transition-opacity duration-300"
          style={{
            background: `radial-gradient(ellipse at top, ${colors.neon}09 0%, transparent 65%)`,
            opacity: active ? 1 : 0,
          }}
        />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={info.extensions.join(',')}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleFileChange}
      />
    </>
  );
}
