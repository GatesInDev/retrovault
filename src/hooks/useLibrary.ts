'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useLibraryStore } from '@/stores/libraryStore';
import { setROMData, deleteROMData } from '@/lib/db';
import type { ROMEntry } from '@/types/library';

export type SortKey = 'name' | 'lastPlayed' | 'addedAt' | 'playCount';

export interface UseLibraryReturn {
  roms: ROMEntry[];
  loading: boolean;
  error: string | null;
  addROMFile: (file: File, consoleId: string) => Promise<string>;
  removeROM: (id: string) => Promise<void>;
  filterByConsole: (roms: ROMEntry[], consoleId: string | null) => ROMEntry[];
  filterBySearch: (roms: ROMEntry[], query: string) => ROMEntry[];
  sortRoms: (roms: ROMEntry[], key: SortKey) => ROMEntry[];
}

export function useLibrary(): UseLibraryReturn {
  const store = useLibraryStore();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      store.loadLibrary();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addROMFile = useCallback(
    async (file: File, consoleId: string): Promise<string> => {
      const id = `rom-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const name = file.name.replace(/\.[^.]+$/, '');

      // Store metadata and binary data together
      await Promise.all([
        store.addROM({
          id,
          name,
          consoleId,
          fileName: file.name,
          fileSize: file.size,
          addedAt: Date.now(),
          playCount: 0,
        }),
        setROMData(id, file),
      ]);

      return id;
    },
    [store]
  );

  const removeROM = useCallback(
    async (id: string) => {
      await Promise.all([
        store.removeROM(id),
        deleteROMData(id),
      ]);
    },
    [store]
  );

  const filterByConsole = useCallback((roms: ROMEntry[], consoleId: string | null): ROMEntry[] => {
    if (!consoleId) return roms;
    return roms.filter((r) => r.consoleId === consoleId);
  }, []);

  const filterBySearch = useCallback((roms: ROMEntry[], query: string): ROMEntry[] => {
    if (!query.trim()) return roms;
    const q = query.toLowerCase();
    return roms.filter((r) => r.name.toLowerCase().includes(q) || r.fileName.toLowerCase().includes(q));
  }, []);

  const sortRoms = useCallback((roms: ROMEntry[], key: SortKey): ROMEntry[] => {
    return [...roms].sort((a, b) => {
      switch (key) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'lastPlayed':
          return (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0);
        case 'addedAt':
          return b.addedAt - a.addedAt;
        case 'playCount':
          return b.playCount - a.playCount;
      }
    });
  }, []);

  return {
    roms: store.roms,
    loading: store.loading,
    error: store.error,
    addROMFile,
    removeROM,
    filterByConsole,
    filterBySearch,
    sortRoms,
  };
}
