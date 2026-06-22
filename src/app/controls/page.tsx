import React from 'react';
import { Gamepad2 } from 'lucide-react';
import { ControlMapper } from '@/components/controls/ControlMapper';

export const metadata = {
  title: 'Controls — RetroVault',
};

export default function ControlsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-800 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Gamepad2 size={20} className="text-zinc-400" />
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">Controls</h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Customize keyboard mappings per console
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8">
        <ControlMapper />
      </main>
    </div>
  );
}
