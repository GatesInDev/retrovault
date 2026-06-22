export interface ControlMapping {
  action: string;
  key: string;
  gamepadButton?: number;
}

export interface ConsoleControls {
  consoleId: string;
  mappings: ControlMapping[];
}

export interface VideoSettings {
  scale: 'fit' | '1x' | '2x' | '3x' | '4x';
  filter: 'none' | 'crt' | 'scanlines' | 'lcd';
  smoothing: boolean;
}

export interface AppSettings {
  theme: 'dark' | 'system';
  videoSettings: VideoSettings;
  autoSave: boolean;
  autoSaveInterval: number; // seconds
  fastForwardSpeed: number; // multiplier
  controls: ConsoleControls[];
  volume: number;
  muted: boolean;
}
