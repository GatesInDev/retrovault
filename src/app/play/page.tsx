'use client';

import React, { useRef, useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  ArrowLeft, Keyboard, Play, Pause, Square, RotateCcw,
  Save, FolderOpen, Zap, Camera, Maximize2, Minimize2,
  Volume2, VolumeX, Gamepad2,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { SaveStatePanel } from '@/components/emulator/SaveStatePanel';
import { FPSCounter } from '@/components/emulator/FPSCounter';
import { Tooltip } from '@/components/ui/Tooltip';
import { Slider } from '@/components/ui/Slider';
import { useEmulator } from '@/hooks/useEmulator';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useEmulatorStore } from '@/stores/emulatorStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { getROM, getROMData } from '@/lib/db';
import { cn } from '@/lib/utils/cn';

const EmulatorScreen = dynamic(
  () => import('@/components/emulator/EmulatorScreen').then((m) => m.EmulatorScreen),
  { ssr: false }
);

const TouchControls = dynamic(
  () => import('@/components/emulator/TouchControls').then((m) => m.TouchControls),
  { ssr: false }
);

// Aspect ratios per console
const ASPECT_RATIOS: Record<string, string> = {
  nes: '256/240', snes: '256/224', gb: '160/144', gbc: '160/144',
  gba: '240/160', sms: '256/192', genesis: '320/224', nds: '256/384', ps1: '4/3',
};

function PlayPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const consoleId = searchParams.get('consoleId');
  const romId     = searchParams.get('romId');

  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const loadedRef   = useRef(false);

  const [saveStateOpen, setSaveStateOpen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [loadError, setLoadError]         = useState<string | null>(null);
  const [showMobileControls, setShowMobileControls] = useState(true);

  const {
    status, fastForward,
    load, pause, resume, stop, reset,
    saveState, loadState, toggleFastForward, takeScreenshot,
  } = useEmulator(canvasRef);

  const { isFullscreen, toggleFullscreen } = useFullscreen(wrapperRef);
  const { settings, updateSettings }       = useSettingsStore();
  const storeConsoleId = useEmulatorStore((s) => s.currentConsoleId);
  const storeRomName   = useEmulatorStore((s) => s.currentROMName);
  const storeStatus    = useEmulatorStore((s) => s.status);

  // Load ROM on mount
  useEffect(() => {
    if (!consoleId || !romId || loadedRef.current) return;
    if (storeStatus === 'running' || storeStatus === 'paused') return;
    loadedRef.current = true;

    (async () => {
      try {
        const [rom, file] = await Promise.all([getROM(romId), getROMData(romId)]);
        if (!rom) { router.replace('/'); return; }
        if (!file) {
          setLoadError('ROM file not found. Please re-add it from the home screen.');
          return;
        }
        await load(file, consoleId, romId);
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : 'Failed to load ROM');
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consoleId, romId]);

  // Redirect if no context
  useEffect(() => {
    if (!consoleId && !storeConsoleId) router.replace('/');
  }, [consoleId, storeConsoleId, router]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      switch (e.key.toLowerCase()) {
        case 'p': status === 'running' ? pause() : resume(); break;
        case 'r': reset(); break;
        case 'f': toggleFastForward(); break;
        case 's': saveState(0); break;
        case 'l': { const id = romId ?? useEmulatorStore.getState().currentROMId ?? ''; if (id) loadState(0, id); break; }
        case 'escape': stop(); break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [status, pause, resume, reset, toggleFastForward, saveState, loadState, stop, romId]);

  const handleScreenshot = () => {
    const url = takeScreenshot();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `screenshot-${Date.now()}.png`;
    a.click();
  };

  const handleLoadState = async (slot: number) => {
    const id = romId ?? useEmulatorStore.getState().currentROMId ?? '';
    if (!id) return;
    await loadState(slot, id);
  };

  const isActive       = status === 'running' || status === 'paused';
  const isRunning      = status === 'running';
  const activeConsoleId = storeConsoleId ?? consoleId;
  const aspectRatio    = activeConsoleId ? (ASPECT_RATIOS[activeConsoleId] ?? '4/3') : '4/3';

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'flex flex-col',
        isFullscreen ? 'fixed inset-0 z-50 bg-black' : 'h-[100dvh] md:min-h-screen md:h-auto overflow-hidden'
      )}
      style={{ background: isFullscreen ? '#000' : '#07070f' }}
    >
      {/* ── Top bar ── */}
      <header className={cn(
        'flex items-center gap-2 px-3 py-2.5 border-b flex-shrink-0 backdrop-blur-sm',
        isFullscreen && 'hidden'
      )}
        style={{ borderColor: 'rgba(0,232,216,0.1)', background: 'rgba(7,7,15,0.95)' }}
      >
        <Link href="/">
          <Button variant="ghost" size="icon" aria-label="Back" className="h-8 w-8">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate leading-tight" style={{ color: 'rgba(255,255,255,0.88)' }}>
            {storeRomName ?? 'Emulator'}
          </p>
          {activeConsoleId && (
            <p className="text-[10px] font-mono uppercase tracking-widest leading-tight" style={{ color: 'var(--muted)' }}>
              {activeConsoleId}
            </p>
          )}
        </div>
        <FPSCounter />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 md:flex hidden"
          onClick={() => setShowShortcuts(v => !v)}
          aria-label="Keyboard shortcuts"
        >
          <Keyboard size={15} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </Button>
      </header>

      {/* ── Error banner ── */}
      {loadError && (
        <div className="mx-3 mt-3 p-3 rounded-lg flex items-center justify-between gap-3 animate-fade-in flex-shrink-0"
          style={{ background: 'rgba(240,34,117,0.08)', border: '1px solid rgba(240,34,117,0.25)', color: '#f02275' }}>
          <span className="text-xs font-mono">{loadError}</span>
          <Link href="/" className="text-xs underline whitespace-nowrap font-mono" style={{ color: '#f02275' }}>Go home</Link>
        </div>
      )}

      {/* ── Canvas ── */}
      <div className={cn(
        'w-full bg-black',
        isFullscreen ? 'flex-1 flex items-center justify-center' : 'flex-shrink-0'
      )}>
        <div
          className={cn(
            'w-full',
            isFullscreen ? 'h-full flex items-center justify-center' : ''
          )}
          style={!isFullscreen ? { aspectRatio, maxHeight: '50vh' } : {}}
        >
          <EmulatorScreen
            canvasRef={canvasRef}
            status={status}
            consoleId={activeConsoleId}
            className="w-full h-full rounded-none"
          />
        </div>
      </div>

      {/* ── Desktop controls bar (hidden on mobile) ── */}
      {!isFullscreen && (
        <div className="hidden md:flex items-center gap-1.5 px-3 py-2.5 border-b flex-shrink-0"
          style={{ background: 'rgba(12,12,24,0.98)', borderColor: 'rgba(0,232,216,0.08)' }}
        >
          <DesktopControls
            status={status}
            fastForward={fastForward}
            settings={settings}
            updateSettings={updateSettings}
            onPlay={() => isRunning ? pause() : resume()}
            onStop={stop}
            onReset={reset}
            onSaveState={() => setSaveStateOpen(true)}
            onLoadState={() => setSaveStateOpen(true)}
            onToggleFastForward={toggleFastForward}
            onScreenshot={handleScreenshot}
          />
        </div>
      )}

      {/* ── Mobile quick-action bar ── */}
      {!isFullscreen && (
        <div className="flex md:hidden items-center justify-between px-3 py-2 border-b flex-shrink-0"
          style={{ background: 'rgba(12,12,24,0.98)', borderColor: 'rgba(0,232,216,0.08)' }}
        >
          {/* Left: play/pause + stop */}
          <div className="flex items-center gap-2">
            <button
              aria-label={isRunning ? 'Pause' : 'Play'}
              disabled={!isActive}
              onClick={isRunning ? pause : resume}
              className="flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-150 active:scale-90 disabled:opacity-40"
              style={isRunning
                ? { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.8)' }
                : { background: '#00e8d8', color: '#07070f', boxShadow: '0 0 14px rgba(0,232,216,0.4)' }
              }
            >
              {isRunning ? <Pause size={16} /> : <Play size={16} className="translate-x-px" />}
            </button>
            <MobileIconBtn icon={Square} label="Stop" disabled={!isActive} onClick={stop} />
            <MobileIconBtn icon={RotateCcw} label="Reset" disabled={!isActive} onClick={reset} />
          </div>

          {/* Center: save/load */}
          <div className="flex items-center gap-2">
            <MobileIconBtn icon={Save} label="Save" disabled={!isActive} onClick={() => setSaveStateOpen(true)} />
            <MobileIconBtn icon={FolderOpen} label="Load" disabled={!isActive} onClick={() => setSaveStateOpen(true)} />
          </div>

          {/* Right: ff + screenshot + toggle controls */}
          <div className="flex items-center gap-2">
            <MobileIconBtn
              icon={Zap}
              label="Fast Forward"
              disabled={!isActive}
              onClick={toggleFastForward}
              active={fastForward}
            />
            <MobileIconBtn icon={Camera} label="Screenshot" disabled={!isActive} onClick={handleScreenshot} />
            <button
              aria-label="Toggle touch controls"
              onClick={() => setShowMobileControls(v => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 active:scale-90"
              style={showMobileControls
                ? { background: 'rgba(0,232,216,0.1)', color: '#00e8d8', border: '1px solid rgba(0,232,216,0.3)', boxShadow: '0 0 8px rgba(0,232,216,0.2)' }
                : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)' }
              }
            >
              <Gamepad2 size={15} />
            </button>
          </div>
        </div>
      )}

      {/* ── Mobile touch controls ── */}
      {!isFullscreen && (
        <div className={cn('flex-shrink-0 md:hidden', showMobileControls ? 'animate-slide-up' : 'hidden')}>
          <TouchControls
            onButtonDown={() => {}}
            onButtonUp={() => {}}
          />
        </div>
      )}

      {/* ── Keyboard shortcuts panel (desktop) ── */}
      {showShortcuts && (
        <div className="hidden md:block absolute top-16 right-4 z-20 rounded-xl p-4 w-60 shadow-xl animate-scale-in"
          style={{ background: 'rgba(12,12,24,0.98)', border: '1px solid rgba(0,232,216,0.12)', backdropFilter: 'blur(12px)' }}
        >
          <h3 className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: '#00e8d8' }}>Shortcuts</h3>
          <div className="flex flex-col gap-1.5 text-xs font-mono" style={{ color: 'var(--muted)' }}>
            {[
              ['P', 'Pause / Resume'],
              ['R', 'Reset'],
              ['F', 'Fast Forward'],
              ['S', 'Save State'],
              ['L', 'Load State'],
              ['Esc', 'Stop'],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between">
                <span>{label}</span>
                <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px]"
                  style={{ background: 'rgba(0,232,216,0.07)', border: '1px solid rgba(0,232,216,0.18)', color: '#00e8d8' }}
                >{key}</kbd>
              </div>
            ))}
          </div>
        </div>
      )}

      <SaveStatePanel
        open={saveStateOpen}
        onClose={() => setSaveStateOpen(false)}
        onSave={async (slot) => { await saveState(slot); setSaveStateOpen(false); }}
        onLoad={handleLoadState}
      />
    </div>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function MobileIconBtn({
  icon: Icon, label, disabled, onClick, active,
}: {
  icon: React.ElementType;
  label: string;
  disabled?: boolean;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 active:scale-90 disabled:opacity-40 disabled:pointer-events-none"
      style={active
        ? { background: 'rgba(0,232,216,0.1)', color: '#00e8d8', border: '1px solid rgba(0,232,216,0.3)', boxShadow: '0 0 8px rgba(0,232,216,0.2)' }
        : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.45)' }
      }
    >
      <Icon size={15} />
    </button>
  );
}

function Divider() {
  return <div className="h-5 w-px mx-0.5 flex-shrink-0" style={{ background: 'rgba(0,232,216,0.1)' }} />;
}

function DesktopControls({
  status, fastForward, settings, updateSettings,
  onPlay, onStop, onReset, onSaveState, onLoadState, onToggleFastForward, onScreenshot,
}: {
  status: import('@/types/emulator').EmulatorStatus;
  fastForward: boolean;
  settings: import('@/types/settings').AppSettings;
  updateSettings: (s: Partial<import('@/types/settings').AppSettings>) => void;
  onPlay: () => void; onStop: () => void; onReset: () => void;
  onSaveState: () => void; onLoadState: () => void;
  onToggleFastForward: () => void; onScreenshot: () => void;
}) {
  const isRunning = status === 'running';
  const isActive  = status === 'running' || status === 'paused';

  return (
    <>
      <Tooltip content={isRunning ? 'Pause' : 'Play'}>
        <Button variant="default" size="icon" disabled={!isActive} onClick={onPlay}>
          {isRunning ? <Pause size={15} /> : <Play size={15} className="translate-x-px" />}
        </Button>
      </Tooltip>
      <Tooltip content="Stop"><Button variant="ghost" size="icon" disabled={!isActive} onClick={onStop}><Square size={15} /></Button></Tooltip>
      <Tooltip content="Reset"><Button variant="ghost" size="icon" disabled={!isActive} onClick={onReset}><RotateCcw size={15} /></Button></Tooltip>
      <Divider />
      <Tooltip content="Save State"><Button variant="ghost" size="icon" disabled={!isActive} onClick={onSaveState}><Save size={15} /></Button></Tooltip>
      <Tooltip content="Load State"><Button variant="ghost" size="icon" disabled={!isActive} onClick={onLoadState}><FolderOpen size={15} /></Button></Tooltip>
      <Divider />
      <Tooltip content={fastForward ? 'Normal Speed' : 'Fast Forward'}>
        <Button variant={fastForward ? 'default' : 'ghost'} size="icon" disabled={!isActive} onClick={onToggleFastForward}>
          <Zap size={15} className={fastForward ? 'text-yellow-300' : ''} />
        </Button>
      </Tooltip>
      <Tooltip content="Screenshot"><Button variant="ghost" size="icon" disabled={!isActive} onClick={onScreenshot}><Camera size={15} /></Button></Tooltip>
      <div className="flex-1" />
      <div className="flex items-center gap-1.5 w-28">
        <Tooltip content={settings.muted ? 'Unmute' : 'Mute'}>
          <Button variant="ghost" size="icon" onClick={() => updateSettings({ muted: !settings.muted })}>
            {settings.muted ? <VolumeX size={15} className="text-zinc-500" /> : <Volume2 size={15} />}
          </Button>
        </Tooltip>
        <Slider min={0} max={1} step={0.01} value={settings.muted ? 0 : settings.volume}
          onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
          showValue={false} aria-label="Volume" className="flex-1" />
      </div>
    </>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07070f' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full animate-spin"
            style={{ border: '2px solid rgba(0,232,216,0.15)', borderTopColor: '#00e8d8' }} />
          <p className="text-sm font-mono" style={{ color: 'var(--muted)' }}>LOADING&hellip;</p>
        </div>
      </div>
    }>
      <PlayPageInner />
    </Suspense>
  );
}
