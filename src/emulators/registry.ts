import type { ConsoleInfo } from '@/types/emulator';

export const CONSOLE_REGISTRY: ConsoleInfo[] = [
  {
    id: 'nes',
    name: 'Nintendo NES',
    manufacturer: 'Nintendo',
    year: 1983,
    extensions: ['.nes'],
    description: 'Classic 8-bit Nintendo',
    color: 'red',
  },
  {
    id: 'snes',
    name: 'Super Nintendo',
    manufacturer: 'Nintendo',
    year: 1990,
    extensions: ['.smc', '.sfc'],
    description: '16-bit era Nintendo',
    color: 'purple',
  },
  {
    id: 'gb',
    name: 'Game Boy',
    manufacturer: 'Nintendo',
    year: 1989,
    extensions: ['.gb'],
    description: 'Handheld game console',
    color: 'green',
  },
  {
    id: 'gbc',
    name: 'Game Boy Color',
    manufacturer: 'Nintendo',
    year: 1998,
    extensions: ['.gbc'],
    description: 'Color handheld',
    color: 'teal',
  },
  {
    id: 'gba',
    name: 'Game Boy Advance',
    manufacturer: 'Nintendo',
    year: 2001,
    extensions: ['.gba'],
    description: '32-bit handheld',
    color: 'indigo',
  },
  {
    id: 'sms',
    name: 'Sega Master System',
    manufacturer: 'Sega',
    year: 1985,
    extensions: ['.sms'],
    description: '8-bit Sega console',
    color: 'blue',
  },
  {
    id: 'genesis',
    name: 'Mega Drive',
    manufacturer: 'Sega',
    year: 1988,
    extensions: ['.md', '.gen', '.bin'],
    description: '16-bit Sega console',
    color: 'orange',
  },
  {
    id: 'nds',
    name: 'Nintendo DS',
    manufacturer: 'Nintendo',
    year: 2004,
    extensions: ['.nds'],
    description: 'Dual screen handheld',
    color: 'pink',
  },
  {
    id: 'ps1',
    name: 'PlayStation 1',
    manufacturer: 'Sony',
    year: 1994,
    extensions: ['.iso', '.bin', '.cue'],
    description: '32-bit Sony console',
    color: 'slate',
  },
];

export function getConsoleInfo(id: string): ConsoleInfo | undefined {
  return CONSOLE_REGISTRY.find((c) => c.id === id);
}
