import { create } from 'zustand';
import type { EmulatorStatus, EmulatorAdapter } from '@/types/emulator';

interface EmulatorState {
  status: EmulatorStatus;
  currentConsoleId: string | null;
  currentROMId: string | null;
  currentROMName: string | null;
  fps: number;
  fastForward: boolean;
  // Stored outside React to avoid serialization issues
  _adapter: EmulatorAdapter | null;
}

interface EmulatorActions {
  setStatus: (status: EmulatorStatus) => void;
  setCurrentROM: (consoleId: string | null, romId: string | null, romName: string | null) => void;
  setFPS: (fps: number) => void;
  toggleFastForward: () => void;
  setAdapter: (adapter: EmulatorAdapter | null) => void;
  getAdapter: () => EmulatorAdapter | null;
  reset: () => void;
}

export type EmulatorStore = EmulatorState & EmulatorActions;

const initialState: EmulatorState = {
  status: 'idle',
  currentConsoleId: null,
  currentROMId: null,
  currentROMName: null,
  fps: 0,
  fastForward: false,
  _adapter: null,
};

export const useEmulatorStore = create<EmulatorStore>((set, get) => ({
  ...initialState,

  setStatus(status) {
    set({ status });
  },

  setCurrentROM(consoleId, romId, romName) {
    set({ currentConsoleId: consoleId, currentROMId: romId, currentROMName: romName });
  },

  setFPS(fps) {
    set({ fps });
  },

  toggleFastForward() {
    set((s) => ({ fastForward: !s.fastForward }));
  },

  setAdapter(adapter) {
    set({ _adapter: adapter });
  },

  getAdapter() {
    return get()._adapter;
  },

  reset() {
    set(initialState);
  },
}));
