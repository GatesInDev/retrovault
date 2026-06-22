import type { AppSettings } from '@/types/settings';

export const APP_NAME = 'RetroVault';
export const APP_TAGLINE = 'Your games. Your rules. Locally.';
export const DB_NAME = 'emulators-db';
export const DB_VERSION = 4;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  videoSettings: {
    scale: 'fit',
    filter: 'none',
    smoothing: false,
  },
  autoSave: false,
  autoSaveInterval: 60,
  fastForwardSpeed: 2,
  controls: [],
  volume: 0.8,
  muted: false,
};

export const SAVE_STATE_SLOTS = 8;

export const CONSOLE_COLORS: Record<string, string> = {
  nes: 'red',
  snes: 'purple',
  gb: 'green',
  gbc: 'teal',
  gba: 'indigo',
  sms: 'blue',
  genesis: 'orange',
  nds: 'pink',
  ps1: 'slate',
};

export const COLOR_MAP: Record<string, { bg: string; border: string; text: string; dot: string; neon: string; glow: string }> = {
  red:    { bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400',    dot: 'bg-red-500',    neon: '#ff4433', glow: 'rgba(255,68,51,0.38)' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', dot: 'bg-purple-500', neon: '#c060ff', glow: 'rgba(192,96,255,0.38)' },
  green:  { bg: 'bg-green-500/10',  border: 'border-green-500/30',  text: 'text-green-400',  dot: 'bg-green-500',  neon: '#22ff88', glow: 'rgba(34,255,136,0.38)' },
  teal:   { bg: 'bg-teal-500/10',   border: 'border-teal-500/30',   text: 'text-teal-400',   dot: 'bg-teal-500',   neon: '#00e8d8', glow: 'rgba(0,232,216,0.38)' },
  indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', text: 'text-indigo-400', dot: 'bg-indigo-500', neon: '#6680ff', glow: 'rgba(102,128,255,0.38)' },
  blue:   { bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   text: 'text-blue-400',   dot: 'bg-blue-500',   neon: '#00ccff', glow: 'rgba(0,204,255,0.38)' },
  orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', dot: 'bg-orange-500', neon: '#ff8822', glow: 'rgba(255,136,34,0.38)' },
  pink:   { bg: 'bg-pink-500/10',   border: 'border-pink-500/30',   text: 'text-pink-400',   dot: 'bg-pink-500',   neon: '#ff44cc', glow: 'rgba(255,68,204,0.38)' },
  slate:  { bg: 'bg-slate-500/10',  border: 'border-slate-500/30',  text: 'text-slate-400',  dot: 'bg-slate-500',  neon: '#aaccff', glow: 'rgba(170,204,255,0.38)' },
};
