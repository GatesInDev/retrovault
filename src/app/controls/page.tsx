import React from 'react';
import { Gamepad2 } from 'lucide-react';
import { ControlMapper } from '@/components/controls/ControlMapper';

export const metadata = {
  title: 'Controls — RetroVault',
};

export default function ControlsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="page-header px-4 sm:px-6 py-4 sm:py-5 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Gamepad2 size={17} style={{ color: '#00e8d8', flexShrink: 0 }} />
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-zinc-100">Controls</h1>
            <p className="text-xs mt-0.5 hidden sm:block font-mono" style={{ color: 'var(--muted)' }}>
              // customize keyboard mappings per console
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <ControlMapper />
      </main>
    </div>
  );
}
