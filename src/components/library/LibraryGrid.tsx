'use client';

import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ROMCard } from './ROMCard';
import { DropZone } from '@/components/ui/DropZone';
import { Select } from '@/components/ui/Select';
import { useLibrary, type SortKey } from '@/hooks/useLibrary';
import { CONSOLE_REGISTRY } from '@/emulators/registry';
import { cn } from '@/lib/utils/cn';

export function LibraryGrid() {
  const { roms, loading, error, addROMFile, removeROM, filterByConsole, filterBySearch, sortRoms } = useLibrary();
  const [search, setSearch] = useState('');
  const [consoleFilter, setConsoleFilter] = useState<string>('');
  const [sortKey, setSortKey] = useState<SortKey>('addedAt');
  const [addingConsoleId, setAddingConsoleId] = useState('');

  const filtered = useMemo(() => {
    let result = roms;
    result = filterByConsole(result, consoleFilter || null);
    result = filterBySearch(result, search);
    result = sortRoms(result, sortKey);
    return result;
  }, [roms, search, consoleFilter, sortKey, filterByConsole, filterBySearch, sortRoms]);

  const handleDropFiles = async (files: File[]) => {
    for (const file of files) {
      // Try to detect console from extension
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      const matched = CONSOLE_REGISTRY.find((c) => c.extensions.includes(ext));
      const cId = matched?.id ?? addingConsoleId ?? 'nes';
      await addROMFile(file, cId);
    }
  };

  const consoleOptions = [
    { value: '', label: 'All Consoles' },
    ...CONSOLE_REGISTRY.map((c) => ({ value: c.id, label: c.name })),
  ];

  const sortOptions: { value: SortKey; label: string }[] = [
    { value: 'addedAt',    label: 'Recently Added' },
    { value: 'lastPlayed', label: 'Last Played' },
    { value: 'name',       label: 'Name' },
    { value: 'playCount',  label: 'Play Count' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-zinc-500 text-sm">Loading library&hellip;</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-red-400 text-sm">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Search ROMs&hellip;"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              'w-full h-9 pl-9 pr-3 rounded-md text-sm',
              'bg-zinc-800 text-zinc-200 border border-zinc-700',
              'placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
              'transition-colors duration-150'
            )}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select
            options={consoleOptions}
            value={consoleFilter}
            onChange={(e) => setConsoleFilter(e.target.value)}
            aria-label="Filter by console"
            className="w-40"
          />
          <Select
            options={sortOptions}
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            aria-label="Sort by"
            className="w-40"
          />
        </div>
      </div>

      {/* Count */}
      {roms.length > 0 && (
        <p className="text-xs text-zinc-500">
          {filtered.length} of {roms.length} game{roms.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((rom) => (
            <ROMCard key={rom.id} rom={rom} onDelete={removeROM} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {roms.length === 0 ? (
            <DropZone
              onFiles={handleDropFiles}
              multiple
              label="Drop ROM files here to add to library"
              sublabel="Supports NES, SNES, GB, GBC, GBA, SMS, Genesis, NDS, PS1"
              className="py-16"
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Search size={32} className="text-zinc-700" />
              <p className="text-sm text-zinc-500">No games match your search</p>
            </div>
          )}
        </div>
      )}

      {/* Drop zone when library has items */}
      {roms.length > 0 && (
        <DropZone
          onFiles={handleDropFiles}
          multiple
          label="Drop more ROM files"
          sublabel="Auto-detected by file extension"
          className="py-8"
        />
      )}
    </div>
  );
}
