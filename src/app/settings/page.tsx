'use client';

import React, { useEffect } from 'react';
import { Settings, RotateCcw } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { Slider } from '@/components/ui/Slider';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const { settings, loaded, loadSettings, updateSettings, updateVideoSettings, resetSettings } = useSettingsStore();

  useEffect(() => {
    if (!loaded) loadSettings();
  }, [loaded, loadSettings]);

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Loading settings&hellip;</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="page-header px-4 sm:px-6 py-4 sm:py-5 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings size={17} style={{ color: '#00e8d8', flexShrink: 0 }} />
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-zinc-100">Settings</h1>
              <p className="text-xs mt-0.5 hidden sm:block font-mono" style={{ color: 'var(--muted)' }}>
                // preferences stored locally in IndexedDB
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw size={13} />}
            onClick={() => resetSettings()}
          >
            Reset to Defaults
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        {/* Video */}
        <section className="flex flex-col gap-4">
          <h2 className="retro-heading">Video</h2>
          <div className="section-card flex flex-col gap-4 p-5">
            <Select
              label="Scale"
              id="video-scale"
              value={settings.videoSettings.scale}
              onChange={(e) => updateVideoSettings({ scale: e.target.value as typeof settings.videoSettings.scale })}
              options={[
                { value: 'fit',  label: 'Fit to screen' },
                { value: '1x',   label: '1× (native)' },
                { value: '2x',   label: '2× scale' },
                { value: '3x',   label: '3× scale' },
                { value: '4x',   label: '4× scale' },
              ]}
            />
            <Select
              label="Filter"
              id="video-filter"
              value={settings.videoSettings.filter}
              onChange={(e) => updateVideoSettings({ filter: e.target.value as typeof settings.videoSettings.filter })}
              options={[
                { value: 'none',      label: 'None (sharp pixels)' },
                { value: 'crt',       label: 'CRT' },
                { value: 'scanlines', label: 'Scanlines' },
                { value: 'lcd',       label: 'LCD' },
              ]}
            />
            <Toggle
              id="video-smoothing"
              label="Bilinear Smoothing"
              description="Blurs pixels for a softer look"
              checked={settings.videoSettings.smoothing}
              onChange={(e) => updateVideoSettings({ smoothing: e.target.checked })}
            />
          </div>
        </section>

        {/* Audio */}
        <section className="flex flex-col gap-4">
          <h2 className="retro-heading">Audio</h2>
          <div className="section-card flex flex-col gap-4 p-5">
            <Slider
              label="Volume"
              id="volume"
              min={0}
              max={1}
              step={0.01}
              value={settings.volume}
              onChange={(e) => updateSettings({ volume: parseFloat(e.target.value) })}
              formatValue={(v) => `${Math.round(v * 100)}%`}
            />
            <Toggle
              id="muted"
              label="Mute"
              description="Silence all audio output"
              checked={settings.muted}
              onChange={(e) => updateSettings({ muted: e.target.checked })}
            />
          </div>
        </section>

        {/* Emulation */}
        <section className="flex flex-col gap-4">
          <h2 className="retro-heading">Emulation</h2>
          <div className="section-card flex flex-col gap-4 p-5">
            <Toggle
              id="auto-save"
              label="Auto Save"
              description="Automatically save state at regular intervals"
              checked={settings.autoSave}
              onChange={(e) => updateSettings({ autoSave: e.target.checked })}
            />
            {settings.autoSave && (
              <Slider
                label="Auto Save Interval"
                id="auto-save-interval"
                min={15}
                max={300}
                step={15}
                value={settings.autoSaveInterval}
                onChange={(e) => updateSettings({ autoSaveInterval: parseInt(e.target.value) })}
                formatValue={(v) => `${v}s`}
              />
            )}
            <Slider
              label="Fast Forward Speed"
              id="ff-speed"
              min={2}
              max={8}
              step={1}
              value={settings.fastForwardSpeed}
              onChange={(e) => updateSettings({ fastForwardSpeed: parseInt(e.target.value) })}
              formatValue={(v) => `${v}×`}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
