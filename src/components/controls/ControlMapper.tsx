'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Keyboard } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useSettingsStore } from '@/stores/settingsStore';
import { CONSOLE_REGISTRY } from '@/emulators/registry';
import { cn } from '@/lib/utils/cn';

const DEFAULT_ACTIONS_BY_CONSOLE: Record<string, string[]> = {
  nes:     ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'],
  snes:    ['up', 'down', 'left', 'right', 'a', 'b', 'x', 'y', 'l', 'r', 'start', 'select'],
  gb:      ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'],
  gbc:     ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'],
  gba:     ['up', 'down', 'left', 'right', 'a', 'b', 'l', 'r', 'start', 'select'],
  sms:     ['up', 'down', 'left', 'right', 'button1', 'button2', 'pause'],
  genesis: ['up', 'down', 'left', 'right', 'a', 'b', 'c', 'x', 'y', 'z', 'start', 'mode'],
  nds:     ['up', 'down', 'left', 'right', 'a', 'b', 'x', 'y', 'l', 'r', 'start', 'select'],
  ps1:     ['up', 'down', 'left', 'right', 'cross', 'circle', 'square', 'triangle', 'l1', 'l2', 'r1', 'r2', 'start', 'select'],
};

const DEFAULT_KEY_BINDINGS: Record<string, string> = {
  up:       'ArrowUp',
  down:     'ArrowDown',
  left:     'ArrowLeft',
  right:    'ArrowRight',
  a:        'KeyX',
  b:        'KeyZ',
  x:        'KeyS',
  y:        'KeyA',
  l:        'KeyQ',
  r:        'KeyW',
  l1:       'KeyQ',
  l2:       'KeyA',
  r1:       'KeyW',
  r2:       'KeyS',
  start:    'Enter',
  select:   'ShiftLeft',
  button1:  'KeyX',
  button2:  'KeyZ',
  c:        'KeyC',
  z:        'KeyV',
  mode:     'KeyM',
  pause:    'Enter',
  cross:    'KeyX',
  circle:   'KeyC',
  square:   'KeyZ',
  triangle: 'KeyS',
};

function formatKey(code: string): string {
  return code
    .replace('Key', '')
    .replace('Arrow', '')
    .replace('Digit', '')
    .replace('Left', 'L ')
    .replace('Right', 'R ')
    .replace('Space', 'Space')
    .replace('Shift', 'Shift');
}

interface RowProps {
  action: string;
  currentKey: string;
  isRecording: boolean;
  onStartRecord: () => void;
}

function MappingRow({ action, currentKey, isRecording, onStartRecord }: RowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between py-3 px-4 rounded-lg border',
        'transition-colors duration-150',
        isRecording ? 'border-blue-500 bg-blue-500/5' : 'border-zinc-800 bg-zinc-900'
      )}
    >
      <span className="text-sm font-medium text-zinc-200 capitalize w-32">{action.replace(/([A-Z])/g, ' $1')}</span>

      <div className="flex items-center gap-3">
        {/* Key display */}
        <kbd
          className={cn(
            'px-2.5 py-1 rounded-md text-xs font-mono border min-w-[60px] text-center',
            isRecording
              ? 'border-blue-500 text-blue-400 bg-blue-500/10 animate-pulse'
              : 'border-zinc-700 text-zinc-300 bg-zinc-800'
          )}
        >
          {isRecording ? 'Press key…' : formatKey(currentKey) || '—'}
        </kbd>

        <Button
          variant={isRecording ? 'default' : 'ghost'}
          size="sm"
          onClick={onStartRecord}
          leftIcon={<Keyboard size={13} />}
          aria-label={`Remap ${action}`}
        >
          {isRecording ? 'Listening' : 'Remap'}
        </Button>
      </div>
    </div>
  );
}

export function ControlMapper() {
  const { settings, updateControlMapping } = useSettingsStore();
  const [selectedConsole, setSelectedConsole] = useState(CONSOLE_REGISTRY[0]?.id ?? 'nes');
  const [recordingAction, setRecordingAction] = useState<string | null>(null);

  const consoleOptions = CONSOLE_REGISTRY.map((c) => ({ value: c.id, label: c.name }));
  const actions = DEFAULT_ACTIONS_BY_CONSOLE[selectedConsole] ?? [];

  const getKey = useCallback(
    (action: string): string => {
      const consoleControls = settings.controls.find((c) => c.consoleId === selectedConsole);
      const mapping = consoleControls?.mappings.find((m) => m.action === action);
      return mapping?.key ?? DEFAULT_KEY_BINDINGS[action] ?? '';
    },
    [settings.controls, selectedConsole]
  );

  useEffect(() => {
    if (!recordingAction) return;

    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.code === 'Escape') {
        setRecordingAction(null);
        return;
      }
      updateControlMapping(selectedConsole, { action: recordingAction, key: e.code });
      setRecordingAction(null);
    };

    window.addEventListener('keydown', handleKey, { capture: true });
    return () => window.removeEventListener('keydown', handleKey, { capture: true });
  }, [recordingAction, selectedConsole, updateControlMapping]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Control Mapping</h2>
          <p className="text-sm text-zinc-400 mt-1">Click &ldquo;Remap&rdquo; then press any key to reassign.</p>
        </div>
        <Select
          options={consoleOptions}
          value={selectedConsole}
          onChange={(e) => {
            setSelectedConsole(e.target.value);
            setRecordingAction(null);
          }}
          aria-label="Select console"
          className="w-48"
        />
      </div>

      {recordingAction && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-500/40 bg-blue-500/5 text-sm text-blue-300">
          <Keyboard size={14} />
          Press a key to map to <strong className="capitalize">{recordingAction}</strong>, or Escape to cancel.
        </div>
      )}

      <div className="flex flex-col gap-2">
        {actions.map((action) => (
          <MappingRow
            key={action}
            action={action}
            currentKey={getKey(action)}
            isRecording={recordingAction === action}
            onStartRecord={() => setRecordingAction(recordingAction === action ? null : action)}
          />
        ))}
      </div>
    </div>
  );
}
