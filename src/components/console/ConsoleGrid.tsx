import React from 'react';
import { ConsoleCard } from './ConsoleCard';
import { CONSOLE_REGISTRY } from '@/emulators/registry';

export function ConsoleGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      {CONSOLE_REGISTRY.map((console) => (
        <div key={console.id} className="animate-fade-in">
          <ConsoleCard console={console} />
        </div>
      ))}
    </div>
  );
}
