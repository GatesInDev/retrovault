import { openDB, type IDBPDatabase } from 'idb';
import type { ROMEntry, SaveStateEntry } from '@/types/library';
import type { AppSettings } from '@/types/settings';
import { DB_NAME, DB_VERSION, DEFAULT_SETTINGS } from '@/lib/constants';

interface ROMDataEntry {
  id: string;
  data: ArrayBuffer;
  fileName: string;
  mimeType: string;
}

interface EmulatorDB {
  roms: {
    key: string;
    value: Omit<ROMEntry, 'saveStates'>;
    indexes: { 'by-consoleId': string; 'by-addedAt': number };
  };
  'save-states': {
    key: string;
    value: Omit<SaveStateEntry, 'data'> & { data: Uint8Array };
    indexes: { 'by-romId': string; 'by-slot': number };
  };
  settings: {
    key: string;
    value: { id: string; data: AppSettings };
  };
  'rom-data': {
    key: string;
    value: ROMDataEntry;
  };
}

let dbPromise: Promise<IDBPDatabase<EmulatorDB>> | null = null;

function getDB(): Promise<IDBPDatabase<EmulatorDB>> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not available on the server'));
  }
  if (!dbPromise) {
    dbPromise = openDB<EmulatorDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const romStore = db.createObjectStore('roms', { keyPath: 'id' });
          romStore.createIndex('by-consoleId', 'consoleId');
          romStore.createIndex('by-addedAt', 'addedAt');

          const ssStore = db.createObjectStore('save-states', { keyPath: 'id' });
          ssStore.createIndex('by-romId', 'romId');
          ssStore.createIndex('by-slot', 'slot');

          db.createObjectStore('settings', { keyPath: 'id' });
        }
        if (oldVersion < 4) {
          // Store for actual ROM binary data
          db.createObjectStore('rom-data', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

// ─── ROMs ────────────────────────────────────────────────────────────────────

export async function getROM(id: string): Promise<ROMEntry | undefined> {
  const db = await getDB();
  const rom = await db.get('roms', id);
  if (!rom) return undefined;
  const saveStates = await getSaveStates(id);
  return { ...rom, saveStates };
}

export async function getAllROMs(): Promise<ROMEntry[]> {
  const db = await getDB();
  const roms = await db.getAll('roms');
  const result: ROMEntry[] = [];
  for (const rom of roms) {
    const saveStates = await getSaveStates(rom.id);
    result.push({ ...rom, saveStates });
  }
  return result;
}

export async function addROM(rom: Omit<ROMEntry, 'saveStates'>): Promise<string> {
  const db = await getDB();
  await db.add('roms', rom);
  return rom.id;
}

export async function updateROM(rom: Partial<Omit<ROMEntry, 'saveStates'>> & { id: string }): Promise<void> {
  const db = await getDB();
  const existing = await db.get('roms', rom.id);
  if (!existing) throw new Error(`ROM ${rom.id} not found`);
  await db.put('roms', { ...existing, ...rom });
}

export async function deleteROM(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('roms', id);
  // Also delete binary data and all save states for this ROM
  const saveStates = await db.getAllFromIndex('save-states', 'by-romId', id);
  const tx = db.transaction('save-states', 'readwrite');
  await Promise.all(saveStates.map((ss) => tx.store.delete(ss.id)));
  await tx.done;
  await deleteROMData(id);
}

// ─── ROM Binary Data ─────────────────────────────────────────────────────────

export async function getROMData(id: string): Promise<File | undefined> {
  const db = await getDB();
  const entry = await db.get('rom-data', id);
  if (!entry) return undefined;
  return new File([entry.data], entry.fileName, { type: entry.mimeType });
}

export async function setROMData(id: string, file: File): Promise<void> {
  const db = await getDB();
  const buffer = await file.arrayBuffer();
  await db.put('rom-data', {
    id,
    data: buffer,
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
  });
}

export async function deleteROMData(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('rom-data', id);
}

// ─── Save States ─────────────────────────────────────────────────────────────

export async function getSaveStates(romId: string): Promise<SaveStateEntry[]> {
  const db = await getDB();
  const states = await db.getAllFromIndex('save-states', 'by-romId', romId);
  return states.sort((a, b) => a.slot - b.slot);
}

export async function addSaveState(state: SaveStateEntry): Promise<string> {
  const db = await getDB();
  // Replace existing state in same slot for same ROM
  const existing = await db.getAllFromIndex('save-states', 'by-romId', state.romId);
  const sameSlot = existing.find((s) => s.slot === state.slot);
  if (sameSlot) {
    await db.delete('save-states', sameSlot.id);
  }
  await db.add('save-states', state);
  return state.id;
}

export async function deleteSaveState(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('save-states', id);
}

// ─── Settings ────────────────────────────────────────────────────────────────

const SETTINGS_KEY = 'app-settings';

export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  const entry = await db.get('settings', SETTINGS_KEY);
  if (!entry) return DEFAULT_SETTINGS;
  return entry.data;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { id: SETTINGS_KEY, data: settings });
}
