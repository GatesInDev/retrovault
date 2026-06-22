'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Play, BookOpen, Gamepad2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useEmulatorStore } from '@/stores/emulatorStore';

const NAV_ITEMS = [
  { href: '/',         icon: Play,     label: 'Play'     },
  { href: '/library',  icon: BookOpen, label: 'Library'  },
  { href: '/controls', icon: Gamepad2, label: 'Controls' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function BottomNav() {
  const pathname = usePathname();
  const status = useEmulatorStore((s) => s.status);
  const isRunning = status === 'running' || status === 'paused';

  // Hide on /play — the emulator page has its own bottom bar
  if (pathname === '/play') return null;

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 md:hidden',
        'bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800/80',
        'pb-[env(safe-area-inset-bottom)]'
      )}
    >
      <div className="flex items-stretch h-14">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium',
                'transition-colors duration-150 active:bg-zinc-800/50',
                isActive ? 'text-blue-400' : 'text-zinc-500'
              )}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                {/* Running indicator dot on Play tab */}
                {href === '/' && isRunning && (
                  <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse-dot" />
                )}
              </div>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
