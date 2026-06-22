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

  const handleCardClick = useCallback(() => {
    fileInputRef.current?.click();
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Load ${info.name} game`}
        aria-busy={loading}
        onClick={handleCardClick}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(); }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'group relative flex flex-col rounded-xl border overflow-hidden cursor-pointer select-none',
          'bg-zinc-900 transition-all duration-200 ease-out',
          'hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
          isDragOver ? cn('scale-[1.02] shadow-xl shadow-black/50', colors.border.replace('/30', '/60')) : colors.border,
          loading && 'opacity-70 pointer-events-none'
        )}
      >
        {/* Colored accent top bar */}
        <div className={cn('h-0.5 w-full transition-all duration-200 group-hover:h-1', colors.dot)} />

        {/* Card content */}
        <div className="flex flex-col gap-3 p-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-zinc-100 tracking-tight truncate">{info.name}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{info.manufacturer} · {info.year}</p>
            </div>

            {/* Action icon */}
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0',
                'transition-all duration-200 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100',
                colors.bg
              )}
            >
              {loading
                ? <Upload size={13} className={cn(colors.text, 'animate-bounce-subtle')} />
                : <Play size={13} className={cn(colors.text, 'translate-x-px')} />
              }
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-zinc-400 leading-relaxed">{info.description}</p>

          {/* Extensions */}
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {info.extensions.map((ext) => (
              <span
                key={ext}
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs font-mono border',
                  'transition-colors duration-150',
                  colors.bg, colors.text, colors.border
                )}
              >
                {ext}
              </span>
            ))}
          </div>
        </div>

        {/* Drag over hint */}
        {isDragOver && (
          <div className={cn(
            'absolute inset-0 flex items-center justify-center rounded-xl',
            'bg-zinc-950/80 backdrop-blur-sm animate-fade-in',
          )}>
            <div className={cn('flex flex-col items-center gap-2', colors.text)}>
              <Upload size={24} className="animate-bounce-subtle" />
              <span className="text-sm font-medium">Drop to load</span>
            </div>
          </div>
        )}

        {/* Subtle color hover overlay */}
        <div
          className={cn(
            'absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100',
            'transition-opacity duration-300 rounded-xl',
            colors.bg
          )}
          style={{ mixBlendMode: 'overlay' }}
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
