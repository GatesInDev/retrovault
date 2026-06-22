'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Play, Save, Gamepad2, Settings, Zap } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useEmulatorStore } from '@/stores/emulatorStore';
import { useGamepad } from '@/hooks/useGamepad';
import { Tooltip } from '@/components/ui/Tooltip';
import { APP_NAME } from '@/lib/constants';

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/',         icon: <Play size={17} />,     label: 'Home' },
  { href: '/library',  icon: <BookOpen size={17} />, label: 'Library' },
  { href: '/controls', icon: <Gamepad2 size={17} />, label: 'Controls' },
  { href: '/settings', icon: <Settings size={17} />, label: 'Settings' },
];

export function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  const pathname = usePathname();
  const status = useEmulatorStore((s) => s.status);
  const romName = useEmulatorStore((s) => s.currentROMName);
  const { isConnected } = useGamepad();

  const isRunning = status === 'running' || status === 'paused';

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        'fixed left-0 top-0 bottom-0 z-40 flex flex-col glass-dark',
        'transition-all duration-200 ease-out',
        expanded ? 'w-[220px]' : 'w-[64px]'
      )}
      style={{ borderRight: '1px solid rgba(80,80,160,0.18)' }}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 overflow-hidden" style={{ borderBottom: '1px solid rgba(80,80,160,0.15)' }}>
        <div
          className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg"
          style={{
            background: 'rgba(0,232,216,0.1)',
            boxShadow: '0 0 14px rgba(0,232,216,0.3), inset 0 0 6px rgba(0,232,216,0.08)',
          }}
        >
          <Zap size={15} style={{ color: '#00e8d8' }} />
        </div>
        <span
          className={cn(
            'ml-3 font-semibold text-zinc-100 text-sm tracking-tight whitespace-nowrap',
            'transition-all duration-200',
            expanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
          )}
        >
          {APP_NAME}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 flex flex-col gap-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Tooltip key={item.href} content={item.label} side="right">
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-medium overflow-hidden',
                  'transition-all duration-150 relative'
                )}
                style={isActive ? {
                  color: '#00e8d8',
                  background: 'rgba(0,232,216,0.06)',
                  boxShadow: 'inset 3px 0 0 #00e8d8',
                } : {
                  color: 'var(--muted)',
                }}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                <span
                  className={cn(
                    'whitespace-nowrap transition-all duration-200',
                    expanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none w-0'
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </Tooltip>
          );
        })}

        {/* Now playing link */}
        {isRunning && (
          <Tooltip content={romName ?? 'Now Playing'} side="right">
            <Link
              href="/play"
              className={cn(
                'flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-medium mt-2 overflow-hidden',
                'transition-all duration-150 relative'
              )}
              style={pathname === '/play' ? {
                color: '#22ff88',
                background: 'rgba(34,255,136,0.06)',
                boxShadow: 'inset 3px 0 0 #22ff88',
              } : {
                color: 'var(--muted)',
              }}
            >
              <span className="flex-shrink-0">
                <Save size={17} />
              </span>
              <span
                className={cn(
                  'whitespace-nowrap transition-all duration-200 truncate max-w-[120px]',
                  expanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none w-0'
                )}
              >
                {romName ?? 'Now Playing'}
              </span>
            </Link>
          </Tooltip>
        )}
      </nav>

      {/* Status */}
      <div className="py-4 px-3 flex flex-col gap-2.5" style={{ borderTop: '1px solid rgba(80,80,160,0.15)' }}>
        {/* Emulator status dot */}
        <div className="flex items-center gap-3 overflow-hidden">
          <span
            className={cn(
              'flex-shrink-0 h-2 w-2 rounded-full transition-all duration-500',
              isRunning ? 'animate-pulse-dot' : ''
            )}
            style={{
              background: isRunning ? '#22ff88' : 'rgba(80,80,160,0.4)',
              boxShadow: isRunning ? '0 0 6px rgba(34,255,136,0.8)' : 'none',
            }}
          />
          <span
            className={cn(
              'text-xs whitespace-nowrap font-mono transition-all duration-200',
              expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
            style={{ color: 'var(--muted)' }}
          >
            {isRunning ? (status === 'paused' ? 'PAUSED' : 'RUNNING') : 'IDLE'}
          </span>
        </div>

        {/* Gamepad */}
        {isConnected && (
          <div className="flex items-center gap-3 overflow-hidden">
            <Gamepad2 size={14} style={{ color: '#00e8d8', flexShrink: 0 }} />
            <span
              className={cn(
                'text-xs whitespace-nowrap font-mono transition-all duration-200',
                expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
              )}
              style={{ color: 'var(--muted)' }}
            >
              GAMEPAD ON
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
