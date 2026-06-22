import { create } from 'zustand';
import type { ROMEntry } from '@/types/library';
import { getAllROMs, addROM as dbAddROM, updateROM as dbUpdateROM, deleteROM as dbDeleteROM } from '@/lib/db';

interface LibraryState {
  roms: ROMEntry[];
  loading: boolean;
  error: string | null;
}

interface LibraryActions {
  loadLibrary: () => Promise<void>;
  addROM: (rom: Omit<ROMEntry, 'saveStates'>) => Promise<void>;
  updateROM: (rom: Partial<Omit<ROMEntry, 'saveStates'>> & { id: string }) => Promise<void>;
  removeROM: (id: string) => Promise<void>;
}

export type LibraryStore = LibraryState & LibraryActions;

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  roms: [],
  loading: false,
  error: null,

  async loadLibrary() {
    set({ loading: true, error: null });
    try {
      const roms = await getAllROMs();
      set({ roms, loading: false });
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Failed to load library' });
    }
  },

  async addROM(rom) {
    await dbAddROM(rom);
    // Reload to get saveStates merged in
    const roms = await getAllROMs();
    set({ roms });
  },

  async updateROM(rom) {
    await dbUpdateROM(rom);
    set((state) => ({
      roms: state.roms.map((r) => (r.id === rom.id ? { ...r, ...rom } : r)),
    }));
  },

  async removeROM(id) {
    await dbDeleteROM(id);
    set((state) => ({ roms: state.roms.filter((r) => r.id !== id) }));
  },
}));
