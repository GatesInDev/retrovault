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
import { getROM } from '@/lib/db';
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
  const [saveStateOpen, setSaveStateOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const {
    status, fastForward,
    load, pause, resume, stop, reset,
    saveState, loadState, toggleFastForward, takeScreenshot,
  } = useEmulator(canvasRef);

  const storeConsoleId = useEmulatorStore((s) => s.currentConsoleId);
  const storeRomName   = useEmulatorStore((s) => s.currentROMName);
  const storeStatus    = useEmulatorStore((s) => s.status);

  // Load ROM on mount if params present and nothing running
  useEffect(() => {
    if (!consoleId || !romId) return;
    if (storeStatus === 'running' || storeStatus === 'paused') return; // already loaded

    (async () => {
      try {
        // Try to get file from library store
        // Since we only store metadata (not the actual file), we need the user to have
        // navigated here via ConsoleCard (which sets the file) or library (which re-opens picker)
        // For the library flow where file isn't available, show a file picker
        const rom = await getROM(romId);
        if (!rom) {
          router.replace('/');
          return;
        }
        // We can't re-open the file from IndexedDB without the File object.
        // Show a notice to re-select the file.
        // In a full implementation, you'd store the file data in IDB too.
      } catch {
        router.replace('/');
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

      {/* Main area */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-center p-4 gap-0 relative"
      >
        {/* Screen */}
        <div className="w-full max-w-3xl flex flex-col relative">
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
