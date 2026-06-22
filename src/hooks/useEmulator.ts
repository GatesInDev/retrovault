'use client';

import { useCallback, useEffect, useRef, RefObject } from 'react';
import { useEmulatorStore } from '@/stores/emulatorStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { createAdapter } from '@/emulators/adapters';
import { addSaveState, getSaveStates } from '@/lib/db';
import type { SaveStateEntry } from '@/types/library';

export interface UseEmulatorReturn {
  status: import('@/types/emulator').EmulatorStatus;
  fps: number;
  fastForward: boolean;
  load: (file: File, consoleId: string, romId: string) => Promise<void>;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
  saveState: (slot?: number) => Promise<void>;
  loadState: (slot: number, romId: string) => Promise<void>;
  toggleFastForward: () => void;
  takeScreenshot: () => string | null;
}

export function useEmulator(canvasRef: RefObject<HTMLCanvasElement | null>): UseEmulatorReturn {
  const store = useEmulatorStore();
  const library = useLibraryStore();
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fpsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const adapter = store.getAdapter();
      if (adapter) {
        adapter.dispose();
        store.setAdapter(null);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      if (fpsIntervalRef.current) {
        clearInterval(fpsIntervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(
    async (file: File, consoleId: string, romId: string) => {
      try {
        store.setStatus('loading');

        // Dispose old adapter
        const oldAdapter = store.getAdapter();
        if (oldAdapter) {
          oldAdapter.dispose();
          store.setAdapter(null);
        }

        // Create new adapter
        const adapter = await createAdapter(consoleId);

        // Set up canvas
        if (!canvasRef.current) throw new Error('Canvas not available');
        adapter.setCanvas(canvasRef.current);

        // Set up audio context
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        adapter.setAudioContext(audioCtxRef.current);

        // Load ROM
        await adapter.loadROM(file);

        store.setAdapter(adapter);
        store.setCurrentROM(consoleId, romId, file.name);

        // Start FPS polling
        if (fpsIntervalRef.current) clearInterval(fpsIntervalRef.current);
        fpsIntervalRef.current = setInterval(() => {
          const a = store.getAdapter();
          if (a) store.setFPS(a.getFPS());
        }, 500);

        // Auto-start
        await adapter.start();
        store.setStatus('running');

        // Update last played
        await library.updateROM({
          id: romId,
          lastPlayedAt: Date.now(),
          playCount: (library.roms.find((r) => r.id === romId)?.playCount ?? 0) + 1,
        });
      } catch (err) {
        console.error('[useEmulator] load error:', err);
        store.setStatus('error');
        throw err;
      }
    },
    [canvasRef, store, library]
  );

  const start = useCallback(async () => {
    const adapter = store.getAdapter();
    if (!adapter) return;
    await adapter.start();
    store.setStatus('running');
  }, [store]);

  const pause = useCallback(() => {
    const adapter = store.getAdapter();
    if (!adapter) return;
    adapter.pause();
    store.setStatus('paused');
  }, [store]);

  const resume = useCallback(() => {
    const adapter = store.getAdapter();
    if (!adapter) return;
    adapter.resume();
    store.setStatus('running');
  }, [store]);

  const stop = useCallback(() => {
    const adapter = store.getAdapter();
    if (!adapter) return;
    adapter.stop();
    store.setStatus('idle');
    store.setCurrentROM(null, null, null);
    if (fpsIntervalRef.current) {
      clearInterval(fpsIntervalRef.current);
      fpsIntervalRef.current = null;
    }
    store.setFPS(0);
  }, [store]);

  const reset = useCallback(() => {
    const adapter = store.getAdapter();
    if (!adapter) return;
    adapter.reset();
    store.setStatus('running');
  }, [store]);

  const saveState = useCallback(
    async (slot = 0) => {
      const adapter = store.getAdapter();
      const romId = store.currentROMId;
      if (!adapter || !romId) return;

      const data = await adapter.saveState(slot);
      const screenshot = takeScreenshotInternal();

      const entry: SaveStateEntry = {
        id: `${romId}-slot-${slot}-${Date.now()}`,
        romId,
        slot,
        createdAt: Date.now(),
        screenshot: screenshot ?? undefined,
        data,
      };

      await addSaveState(entry);
      await library.updateROM({ id: romId });
    },
    [store, library]
  );

  const loadState = useCallback(
    async (slot: number, romId: string) => {
      const adapter = store.getAdapter();
      if (!adapter) return;

      const states = await getSaveStates(romId);
      const state = states.find((s) => s.slot === slot);
      if (!state) throw new Error(`No save state in slot ${slot}`);

      await adapter.loadState(state.data, slot);
    },
    [store]
  );

  const toggleFastForward = useCallback(() => {
    store.toggleFastForward();
  }, [store]);

  function takeScreenshotInternal(): string | null {
    if (!canvasRef.current) return null;
    try {
      return canvasRef.current.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  const takeScreenshot = useCallback((): string | null => {
    return takeScreenshotInternal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasRef]);

  return {
    status: store.status,
    fps: store.fps,
    fastForward: store.fastForward,
    load,
    start,
    pause,
    resume,
    stop,
    reset,
    saveState,
    loadState,
    toggleFastForward,
    takeScreenshot,
  };
}
