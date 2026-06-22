import React from 'react';
import { BookOpen } from 'lucide-react';
import { LibraryGrid } from '@/components/library/LibraryGrid';

export const metadata = { title: 'Library — RetroVault' };

export default function LibraryPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-800 px-4 sm:px-6 py-4 sm:py-5 sticky top-0 z-20 bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <BookOpen size={18} className="text-zinc-400 flex-shrink-0" />
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-zinc-100">Game Library</h1>
            <p className="text-xs text-zinc-500 mt-0.5 hidden sm:block">All your ROMs, stored locally in IndexedDB</p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <LibraryGrid />
      </main>
    </div>
  );
}
