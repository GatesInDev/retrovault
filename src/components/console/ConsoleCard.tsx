'use client';

import React, { useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Play } from 'lucide-react';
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

  const handleCardClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = '';

      try {
        const romId = await addROMFile(file, info.id);
        // Navigate to play page with context
        setCurrentROM(info.id, romId, file.name);
        router.push(`/play?consoleId=${info.id}&romId=${romId}`);
      } catch (err) {
        console.error('[ConsoleCard] Failed to add ROM:', err);
      }
    },
    [addROMFile, info.id, router, setCurrentROM]
  );

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Load ${info.name} game`}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleCardClick();
        }}
        className={cn(
          'group relative flex flex-col rounded-xl border overflow-hidden cursor-pointer',
          'bg-zinc-900 transition-all duration-200',
          'hover:scale-[1.02] hover:shadow-xl hover:shadow-black/40',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
          colors.border
        )}
      >
        {/* Colored accent top bar */}
        <div className={cn('h-1 w-full', colors.dot)} />

        {/* Card content */}
        <div className="flex flex-col gap-3 p-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-zinc-100 tracking-tight">{info.name}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{info.manufacturer} · {info.year}</p>
            </div>
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg opacity-0 group-hover:opacity-100',
                'transition-opacity duration-150',
                colors.bg
              )}
            >
              <Play size={14} className={colors.text} />
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-zinc-400">{info.description}</p>

          {/* Extensions */}
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {info.extensions.map((ext) => (
              <span
                key={ext}
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs font-mono border',
                  colors.bg, colors.text, colors.border
                )}
              >
                {ext}
              </span>
            ))}
          </div>
        </div>

        {/* Hover overlay */}
        <div
          className={cn(
            'absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100',
            'transition-opacity duration-200',
            colors.bg
          )}
          style={{ mixBlendMode: 'overlay' }}
        />
      </div>

      {/* Hidden file input */}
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
