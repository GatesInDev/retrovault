'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Play,
  Save,
  Gamepad2,
  Settings,
  ChevronRight,
  Zap,
} from 'lucide-react';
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
  { href: '/',         icon: <Play size={18} />,     label: 'Home' },
  { href: '/library',  icon: <BookOpen size={18} />, label: 'Library' },
  { href: '/controls', icon: <Gamepad2 size={18} />, label: 'Controls' },
  { href: '/settings', icon: <Settings size={18} />, label: 'Settings' },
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
        'fixed left-0 top-0 bottom-0 z-40 flex flex-col',
        'bg-zinc-950/95 backdrop-blur-sm border-r border-zinc-800/80',
        'transition-all duration-200 ease-out',
        expanded ? 'w-[220px]' : 'w-[64px]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-zinc-800 overflow-hidden">
        <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600">
          <Zap size={16} className="text-white" />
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
      <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Tooltip key={item.href} content={item.label} side="right">
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium',
                  'transition-all duration-150 overflow-hidden',
                  isActive
                    ? 'bg-blue-500/15 text-blue-400'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                )}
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

        {/* Current Game (if running) */}
        {isRunning && (
          <Tooltip content={romName ?? 'Now Playing'} side="right">
            <Link
              href="/play"
              className={cn(
                'flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium mt-2',
                'transition-all duration-150 overflow-hidden',
                pathname === '/play'
                  ? 'bg-green-500/15 text-green-400'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              )}
            >
              <span className="flex-shrink-0">
                <Save size={18} />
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

      {/* Status indicators */}
      <div className="py-4 px-3 border-t border-zinc-800 flex flex-col gap-2">
        {/* Emulator status */}
        <div className="flex items-center gap-3 overflow-hidden">
          <span
            className={cn(
              'flex-shrink-0 h-2 w-2 rounded-full transition-all duration-500',
              isRunning
                ? 'bg-green-400 shadow-[0_0_8px_2px_rgba(74,222,128,0.5)] animate-pulse-dot'
                : 'bg-zinc-700'
            )}
          />
          <span
            className={cn(
              'text-xs text-zinc-500 whitespace-nowrap transition-all duration-200',
              expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
          >
            {isRunning ? (status === 'paused' ? 'Paused' : 'Running') : 'Idle'}
          </span>
        </div>

        {/* Gamepad status */}
        {isConnected && (
          <div className="flex items-center gap-3 overflow-hidden">
            <Gamepad2 size={14} className="flex-shrink-0 text-blue-400" />
            <span
              className={cn(
                'text-xs text-zinc-500 whitespace-nowrap transition-all duration-200',
                expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
              )}
            >
              Gamepad connected
            </span>
          </div>
        )}

        {/* Expand indicator */}
        <ChevronRight
          size={14}
          className={cn(
            'text-zinc-600 transition-transform duration-200 self-start',
            expanded && 'rotate-180'
          )}
        />
      </div>
    </aside>
  );
}
