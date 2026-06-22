import React from 'react';
import Link from 'next/link';
import { Zap, BookOpen, Terminal } from 'lucide-react';
import { ConsoleGrid } from '@/components/console/ConsoleGrid';
import { APP_NAME } from '@/lib/constants';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 glass-dark border-b" style={{ borderColor: 'rgba(80,80,160,0.2)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                background: 'rgba(0,232,216,0.1)',
                boxShadow: '0 0 14px rgba(0,232,216,0.28), inset 0 0 8px rgba(0,232,216,0.08)',
              }}
            >
              <Zap size={16} style={{ color: '#00e8d8' }} />
            </div>
            <span className="font-semibold tracking-tight text-zinc-100">{APP_NAME}</span>
          </div>
          <Link
            href="/library"
            className="hidden sm:flex items-center gap-2 text-sm nav-link"
          >
            <BookOpen size={15} />
            Library
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-14">
        {/* Hero */}
        <div className="mb-10 sm:mb-16 animate-fade-in">
          {/* Terminal eyebrow */}
          <div className="flex items-center gap-2 mb-5">
            <Terminal size={11} style={{ color: '#00e8d8' }} />
            <span
              className="text-[10px] font-mono tracking-[0.2em]"
              style={{ color: '#00e8d8', opacity: 0.65 }}
            >
              RETROVAULT v1.0 // BROWSER ENGINE READY
            </span>
          </div>

          {/* Big title */}
          <h1
            className="text-[2rem] sm:text-[3.5rem] font-bold leading-[1.1] text-zinc-100 mb-4"
            style={{ letterSpacing: '-0.03em', animationDelay: '40ms' }}
          >
            Your games.{' '}
            <span className="gradient-neon animate-text-flicker">
              Your rules.
            </span>
            <br className="hidden sm:block" />
            {' '}Locally.
          </h1>

          {/* Neon rule */}
          <div
            className="h-px mb-5"
            style={{
              width: '6rem',
              background: 'linear-gradient(90deg, #00e8d8, transparent)',
            }}
          />

          {/* Tagline */}
          <p
            className="font-mono text-sm sm:text-base max-w-lg leading-relaxed"
            style={{ color: 'var(--muted)', animationDelay: '80ms' }}
          >
            <span style={{ color: '#5a5a7a' }}>// </span>
            Pick a console, load a ROM, play instantly.
            <br />
            <span style={{ color: '#3a3a5a' }}>// No downloads. No accounts. No server calls.</span>
          </p>
        </div>

        {/* Console selector */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="retro-heading">&gt; Select Console</span>
            <div
              className="flex-1 h-px"
              style={{ background: 'linear-gradient(90deg, rgba(0,232,216,0.2), transparent)' }}
            />
            <span
              className="text-[10px] font-mono hidden sm:block"
              style={{ color: 'rgba(0,232,216,0.4)' }}
            >
              drag &amp; drop or click
            </span>
          </div>
          <ConsoleGrid />
        </section>

        {/* Feature cards */}
        <section className="mt-14 sm:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 stagger-children">
          {[
            {
              title: 'Fully Local',
              desc: 'ROMs and save states live in IndexedDB. Nothing leaves your machine.',
              accent: '#00e8d8',
              tag: 'PRIVACY',
            },
            {
              title: 'Save States',
              desc: 'Snapshot and restore at any point. 8 slots per game, auto-save available.',
              accent: '#f02275',
              tag: 'SAVES',
            },
            {
              title: 'Gamepad Ready',
              desc: 'Plug in any USB or Bluetooth gamepad. Immediate Gamepad API support.',
              accent: '#c060ff',
              tag: 'INPUT',
            },
          ].map((f) => (
            <div key={f.title} className="animate-fade-in feature-card rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div
                  className="h-[2px] w-8 rounded-full"
                  style={{ background: f.accent }}
                />
                <span
                  className="text-[9px] font-mono tracking-[0.15em]"
                  style={{ color: f.accent, opacity: 0.55 }}
                >
                  {f.tag}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-zinc-200 mb-1.5">{f.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{f.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
