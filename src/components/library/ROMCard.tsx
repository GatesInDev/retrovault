'use client';

import React, { useCallback, useState } from 'react';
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
  const [isHovered, setIsHovered] = useState(false);

  const handlePlay = useCallback(() => {
    setCurrentROM(rom.consoleId, rom.id, rom.name);
    router.push(`/play?consoleId=${rom.consoleId}&romId=${rom.id}`);
  }, [rom, router, setCurrentROM]);

  const handleDelete = useCallback(() => {
    onDelete(rom.id);
  }, [rom.id, onDelete]);

  return (
    <div
      className={cn('group flex flex-col rounded-xl overflow-hidden transition-all duration-300')}
      style={{
        background: '#0c0c18',
        boxShadow: isHovered
          ? `0 0 0 1px ${colors.neon}45, 0 0 20px ${colors.glow}, 0 8px 32px rgba(0,0,0,0.6)`
          : '0 0 0 1px rgba(80,80,160,0.2), 0 4px 16px rgba(0,0,0,0.4)',
        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Neon top accent */}
      <div
        className="h-[2px] w-full flex-shrink-0"
        style={{ background: `linear-gradient(90deg, transparent, ${colors.neon}, transparent)` }}
      />

      <div className="p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-zinc-100 truncate" title={rom.name}>
              {rom.name}
            </h3>
            <p className="text-xs mt-0.5 truncate font-mono" style={{ color: 'var(--muted)' }}>
              {rom.fileName}
            </p>
          </div>
          {info && (
            <Badge className={cn(colors.bg, colors.text, colors.border)}>
              {info.name}
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-mono" style={{ color: 'var(--muted)' }}>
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
            <span style={{ color: `${colors.neon}66` }}>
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
            className="hover:bg-[rgba(240,34,117,0.08)]"
            style={{ color: '#f02275' }}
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
