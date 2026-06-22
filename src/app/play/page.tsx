'use client';

import React, { useRef, useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Keyboard, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { EmulatorControls } from '@/components/emulator/EmulatorControls';
import { SaveStatePanel } from '@/components/emulator/SaveStatePanel';
import { TouchControls } from '@/components/emulator/TouchControls';
import { useEmulator } from '@/hooks/useEmulator';
import { useEmulatorStore } from '@/stores/emulatorStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { getROM, getROMData } from '@/lib/db';
import { cn } from '@/lib/utils/cn';

// Lazy-load the canvas screen component (no SSR — uses browser APIs)
const EmulatorScreen = dynamic(
  () => import('@/components/emulator/EmulatorScreen').then((m) => m.EmulatorScreen),
  { ssr: false }
);

function PlayPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const consoleId = searchParams.get('consoleId');
  const romId = searchParams.get('romId');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadStartedRef = useRef(false);
  const [saveStateOpen, setSaveStateOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const {
    status, fastForward,
    load, pause, resume, stop, reset,
    saveState, loadState, toggleFastForward, takeScreenshot,
  } = useEmulator(canvasRef);

  const storeConsoleId = useEmulatorStore((s) => s.currentConsoleId);
  const storeRomName   = useEmulatorStore((s) => s.currentROMName);
  const storeStatus    = useEmulatorStore((s) => s.status);

  // Load ROM on mount — retrieve file bytes from IndexedDB and start emulator
  useEffect(() => {
    if (!consoleId || !romId) return;
    if (loadStartedRef.current) return;
    if (storeStatus === 'running' || storeStatus === 'paused') return;

    loadStartedRef.current = true;

    (async () => {
      try {
        const [rom, file] = await Promise.all([getROM(romId), getROMData(romId)]);

        if (!rom) {
          router.replace('/');
          return;
        }

        if (!file) {
          setLoadError('ROM file not found in local storage. Please re-add it from the home screen.');
          return;
        }

        await load(file, consoleId, romId);
      } catch (err) {
        console.error('[PlayPage] failed to load ROM:', err);
        setLoadError(err instanceof Error ? err.message : 'Failed to load ROM');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consoleId, romId]);

  // Redirect if no ROM context at all
  useEffect(() => {
    if (!consoleId && !storeConsoleId) {
      router.replace('/');
    }
  }, [consoleId, storeConsoleId, router]);

  const handlePlay = () => {
    if (status === 'paused') resume();
  };

  const handlePause = () => {
    if (status === 'running') pause();
  };

  const handleSaveState = async (slot?: number) => {
    await saveState(slot);
    setSaveStateOpen(false);
  };

  const handleLoadState = async (slot: number) => {
    if (!romId && !useEmulatorStore.getState().currentROMId) return;
    const id = romId ?? useEmulatorStore.getState().currentROMId ?? '';
    await loadState(slot, id);
  };

  const handleScreenshot = () => {
    const dataUrl = takeScreenshot();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `screenshot-${Date.now()}.png`;
    a.click();
  };

  const handleTouchButton = (_action: string) => {
    // In a real adapter, this would feed input to the emulator
  };

  const activeConsoleId = storeConsoleId ?? consoleId;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <Link href="/">
          <Button variant="ghost" size="icon" aria-label="Back to home">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-medium text-zinc-200 truncate">
            {storeRomName ?? 'Emulator'}
          </h1>
          {activeConsoleId && (
            <p className="text-xs text-zinc-500">{activeConsoleId.toUpperCase()}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Keyboard shortcuts"
          onClick={() => setShowShortcuts((v) => !v)}
        >
          <Keyboard size={16} />
        </Button>
      </header>

      {/* Error state */}
      {loadError && (
        <div className="mx-4 mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-3">
          <span className="flex-1">{loadError}</span>
          <Link href="/" className="underline whitespace-nowrap hover:text-red-300">
            Go home
          </Link>
        </div>
      )}

      {/* Main area */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-center p-4 gap-0 relative"
      >
        {/* Screen */}
        <div className="w-full max-w-3xl flex flex-col relative animate-fade-in">
          <EmulatorScreen
            canvasRef={canvasRef}
            status={status}
            consoleId={activeConsoleId}
            className="w-full"
          />

          {/* Touch controls overlay */}
          {(status === 'running' || status === 'paused') && (
            <TouchControls
              onButtonDown={handleTouchButton}
              onButtonUp={handleTouchButton}
            />
          )}
        </div>

        {/* Control bar */}
        <div className="w-full max-w-3xl">
          <EmulatorControls
            status={status}
            fastForward={fastForward}
            containerRef={containerRef}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={stop}
            onReset={reset}
            onSaveState={() => setSaveStateOpen(true)}
            onLoadState={() => setSaveStateOpen(true)}
            onToggleFastForward={toggleFastForward}
            onScreenshot={handleScreenshot}
          />
        </div>

        {/* Keyboard shortcuts panel */}
        {showShortcuts && (
          <div className="absolute top-4 right-4 z-20 bg-zinc-900 border border-zinc-800 rounded-xl p-4 w-64 shadow-xl">
            <h3 className="text-xs font-semibold text-zinc-300 mb-3 uppercase tracking-wide">
              Keyboard Shortcuts
            </h3>
            <div className="flex flex-col gap-1.5 text-xs text-zinc-400">
              {[
                ['P', 'Pause / Resume'],
                ['R', 'Reset'],
                ['F', 'Fast Forward'],
                ['S', 'Save State (slot 0)'],
                ['L', 'Load State (slot 0)'],
                ['Esc', 'Stop'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <span>{label}</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-mono text-zinc-300">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Save state panel */}
      <SaveStatePanel
        open={saveStateOpen}
        onClose={() => setSaveStateOpen(false)}
        onSave={handleSaveState}
        onLoad={handleLoadState}
      />
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <p className="text-zinc-500">Loading&hellip;</p>
      </div>
    }>
      <PlayPageInner />
    </Suspense>
  );
}
