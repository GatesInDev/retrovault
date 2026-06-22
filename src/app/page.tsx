import React from 'react';
import Link from 'next/link';
import { Zap, BookOpen } from 'lucide-react';
import { ConsoleGrid } from '@/components/console/ConsoleGrid';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header — hidden on mobile (bottom nav covers navigation) */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-semibold text-zinc-100 tracking-tight">{APP_NAME}</span>
          </div>
          {/* Library link — only show on desktop (mobile uses bottom nav) */}
          <Link
            href="/library"
            className="hidden sm:flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <BookOpen size={15} />
            Library
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        {/* Hero */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-zinc-100 mb-2 sm:mb-3 animate-fade-in">
            {APP_TAGLINE}
          </h1>
          <p className="text-zinc-400 text-sm sm:text-lg max-w-xl animate-fade-in leading-relaxed" style={{ animationDelay: '60ms' }}>
            Pick a console, load a ROM, play instantly. Everything runs in your browser —
            no downloads, no accounts, no server calls.
          </p>
        </div>

        {/* Console grid */}
        <section>
          <h2 className="text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-4">
            Select a Console
          </h2>
          <ConsoleGrid />
        </section>

        {/* Features */}
        <section className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 stagger-children">
          {[
            { title: 'Fully Local',    desc: 'Your ROMs and save states live in IndexedDB. Nothing leaves your machine.' },
            { title: 'Save States',    desc: 'Snapshot and restore your game at any point with 8 save slots per game.' },
            { title: 'Gamepad Support',desc: 'Plug in any USB or Bluetooth gamepad and play immediately via the Gamepad API.' },
          ].map((f) => (
            <div key={f.title} className="animate-fade-in flex flex-col gap-1.5 p-4 sm:p-5 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-colors duration-200">
              <h3 className="text-sm font-semibold text-zinc-200">{f.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
