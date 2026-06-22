export interface ROMEntry {
  id: string;
  name: string;
  consoleId: string;
  fileName: string;
  fileSize: number;
  addedAt: number;
  lastPlayedAt?: number;
  playCount: number;
  saveStates: SaveStateEntry[];
}

export interface SaveStateEntry {
  id: string;
  romId: string;
  slot: number;
  createdAt: number;
  screenshot?: string; // base64 PNG
  data: Uint8Array;
}
