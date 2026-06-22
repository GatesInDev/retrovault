'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Trash2, Clock, BarChart2, HardDrive } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';
import { formatFileSize, formatDate, formatPlayCount } from '@/lib/utils/format';
import { getConsoleInfo } from '@/emulators/registry';
import { COLOR_MAP } from '@/lib/constants';
import { useEmulatorStore } from '@/stores/emulatorStore';
import type { ROMEntry } from '@/types/library';

interface ROMCardProps {
  rom: ROMEntry;
  onDelete: (id: string) => void;
}

export function ROMCard({ rom, onDelete }: ROMCardProps) {
  const router = useRouter();
  const setCurrentROM = useEmulatorStore((s) => s.setCurrentROM);
  const info = getConsoleInfo(rom.consoleId);
  const colors = info ? (COLOR_MAP[info.color] ?? COLOR_MAP['blue']) : COLOR_MAP['blue'];

  const handlePlay = useCallback(() => {
    setCurrentROM(rom.consoleId, rom.id, rom.name);
    router.push(`/play?consoleId=${rom.consoleId}&romId=${rom.id}`);
  }, [rom, router, setCurrentROM]);

  const handleDelete = useCallback(() => {
    onDelete(rom.id);
  }, [rom.id, onDelete]);

  return (
    <div
      className={cn(
        'group flex flex-col rounded-xl border bg-zinc-900',
        'transition-all duration-150 hover:border-zinc-700',
        colors.border
      )}
    >
      {/* Accent */}
      <div className={cn('h-0.5 w-full rounded-t-xl', colors.dot)} />

      <div className="p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-zinc-100 truncate" title={rom.name}>
              {rom.name}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5 truncate">{rom.fileName}</p>
          </div>
          {info && (
            <Badge className={cn(colors.bg, colors.text, colors.border)}>
              {info.name}
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <HardDrive size={11} />
            {formatFileSize(rom.fileSize)}
          </span>
          <span className="flex items-center gap-1">
            <BarChart2 size={11} />
            {formatPlayCount(rom.playCount)}
          </span>
          {rom.lastPlayedAt && (
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {formatDate(rom.lastPlayedAt)}
            </span>
          )}
          {rom.saveStates.length > 0 && (
            <span className="text-zinc-600">
              {rom.saveStates.length} save{rom.saveStates.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <Button
            variant="default"
            size="sm"
            className="flex-1"
            leftIcon={<Play size={13} />}
            onClick={handlePlay}
          >
            Play
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            aria-label={`Delete ${rom.name}`}
            onClick={handleDelete}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}
