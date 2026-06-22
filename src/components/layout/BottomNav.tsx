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

  if (pathname === '/play') return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden glass-dark"
      style={{
        borderTop: '1px solid rgba(80,80,160,0.18)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex items-stretch h-14">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono font-medium tracking-wider',
                'relative transition-colors duration-150 active:opacity-70'
              )}
              style={{ color: isActive ? '#00e8d8' : 'var(--muted)' }}
            >
              {/* Top neon indicator bar */}
              <span
                className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] rounded-b-full transition-all duration-200"
                style={{
                  width: isActive ? '24px' : '0px',
                  background: '#00e8d8',
                  boxShadow: isActive ? '0 0 8px rgba(0,232,216,0.8)' : 'none',
                }}
              />

              <div className="relative">
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.7} />
                {/* Running dot on Play tab */}
                {href === '/' && isRunning && (
                  <span
                    className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full animate-pulse-dot"
                    style={{ background: '#22ff88', boxShadow: '0 0 4px rgba(34,255,136,0.9)' }}
                  />
                )}
              </div>
              <span>{label.toUpperCase()}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
