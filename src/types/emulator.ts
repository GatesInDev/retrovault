export type EmulatorStatus = 'idle' | 'loading' | 'running' | 'paused' | 'error';

export interface EmulatorAdapter {
  id: string;
  name: string;
  manufacturer: string;
  year: number;
  supportedExtensions: string[];
  maxPlayers: number;
  loadROM(file: File): Promise<void>;
  start(): Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
  reset(): void;
  saveState(slot?: number): Promise<Uint8Array>;
  loadState(data: Uint8Array, slot?: number): Promise<void>;
  setCanvas(canvas: HTMLCanvasElement): void;
  setAudioContext(ctx: AudioContext): void;
  getFPS(): number;
  dispose(): void;
}

export interface ConsoleInfo {
  id: string;
  name: string;
  manufacturer: string;
  year: number;
  extensions: string[];
  description: string;
  color: string; // tailwind color name
}
