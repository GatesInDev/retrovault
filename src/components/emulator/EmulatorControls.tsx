'use client';

import React, { RefObject } from 'react';
import {
  Play, Pause, Square, RotateCcw, Save, FolderOpen,
  Zap, Camera, Maximize2, Minimize2, Volume2, VolumeX,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { Tooltip } from '@/components/ui/Tooltip';
import { FPSCounter } from './FPSCounter';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils/cn';
import type { EmulatorStatus } from '@/types/emulator';

interface EmulatorControlsProps {
  status: EmulatorStatus;
  fastForward: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onReset: () => void;
  onSaveState: () => void;
  onLoadState: () => void;
  onToggleFastForward: () => void;
  onScreenshot: () => void;
  className?: string;
}

export function EmulatorControls({
  status,
  fastForward,
  containerRef,
  onPlay,
  onPause,
  onStop,
  onReset,
  onSaveState,
  onLoadState,
  onToggleFastForward,
  onScreenshot,
  className,
}: EmulatorControlsProps) {
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);
  const { settings, updateSettings } = useSettingsStore();

  const isRunning = status === 'running';
  const isPaused  = status === 'paused';
  const isActive  = isRunning || isPaused;

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ volume: Number(e.target.value) });
  };

  const toggleMute = () => {
    updateSettings({ muted: !settings.muted });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-3',
        'bg-zinc-900 border-t border-zinc-800 rounded-b-lg',
        className
      )}
    >
      {/* Play / Pause */}
      <Tooltip content={isRunning ? 'Pause' : isPaused ? 'Resume' : 'Play'}>
        <Button
          variant="default"
          size="icon"
          aria-label={isRunning ? 'Pause' : 'Play'}
          disabled={!isActive}
          onClick={isRunning ? onPause : onPlay}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
        </Button>
      </Tooltip>

      {/* Stop */}
      <Tooltip content="Stop">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Stop"
          disabled={!isActive}
          onClick={onStop}
        >
          <Square size={16} />
        </Button>
      </Tooltip>

      {/* Reset */}
      <Tooltip content="Reset">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Reset"
          disabled={!isActive}
          onClick={onReset}
        >
          <RotateCcw size={16} />
        </Button>
      </Tooltip>

      <div className="h-6 w-px bg-zinc-800 mx-1" />

      {/* Save State */}
      <Tooltip content="Save State">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Save state"
          disabled={!isActive}
          onClick={onSaveState}
        >
          <Save size={16} />
        </Button>
      </Tooltip>

      {/* Load State */}
      <Tooltip content="Load State">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Load state"
          disabled={!isActive}
          onClick={onLoadState}
        >
          <FolderOpen size={16} />
        </Button>
      </Tooltip>

      <div className="h-6 w-px bg-zinc-800 mx-1" />

      {/* Fast Forward */}
      <Tooltip content={fastForward ? 'Normal Speed' : 'Fast Forward'}>
        <Button
          variant={fastForward ? 'default' : 'ghost'}
          size="icon"
          aria-label="Toggle fast forward"
          aria-pressed={fastForward}
          disabled={!isActive}
          onClick={onToggleFastForward}
        >
          <Zap size={16} />
        </Button>
      </Tooltip>

      {/* Screenshot */}
      <Tooltip content="Screenshot">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Take screenshot"
          disabled={!isActive}
          onClick={onScreenshot}
        >
          <Camera size={16} />
        </Button>
      </Tooltip>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Volume */}
      <div className="flex items-center gap-2 w-32">
        <Tooltip content={settings.muted ? 'Unmute' : 'Mute'}>
          <Button variant="ghost" size="icon" aria-label="Toggle mute" onClick={toggleMute}>
            {settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </Button>
        </Tooltip>
        <Slider
          min={0}
          max={1}
          step={0.01}
          value={settings.muted ? 0 : settings.volume}
          onChange={handleVolumeChange}
          showValue={false}
          aria-label="Volume"
          className="flex-1"
        />
      </div>

      <div className="h-6 w-px bg-zinc-800 mx-1" />

      {/* FPS */}
      <FPSCounter />

      <div className="h-6 w-px bg-zinc-800 mx-1" />

      {/* Fullscreen */}
      <Tooltip content={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </Button>
      </Tooltip>
    </div>
  );
}
