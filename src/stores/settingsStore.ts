import { create } from 'zustand';
import type { AppSettings, VideoSettings, ControlMapping } from '@/types/settings';
import { getSettings, saveSettings } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/lib/constants';

interface SettingsState {
  settings: AppSettings;
  loaded: boolean;
}

interface SettingsActions {
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  updateVideoSettings: (partial: Partial<VideoSettings>) => Promise<void>;
  updateControlMapping: (consoleId: string, mapping: ControlMapping) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,

  async loadSettings() {
    try {
      const settings = await getSettings();
      set({ settings, loaded: true });
    } catch {
      set({ settings: DEFAULT_SETTINGS, loaded: true });
    }
  },

  async updateSettings(partial) {
    const next = { ...get().settings, ...partial };
    set({ settings: next });
    await saveSettings(next);
  },

  async updateVideoSettings(partial) {
    const next: AppSettings = {
      ...get().settings,
      videoSettings: { ...get().settings.videoSettings, ...partial },
    };
    set({ settings: next });
    await saveSettings(next);
  },

  async updateControlMapping(consoleId, mapping) {
    const current = get().settings;
    const consoleControls = current.controls.find((c) => c.consoleId === consoleId);
    let newControls = current.controls;

    if (consoleControls) {
      newControls = current.controls.map((c) => {
        if (c.consoleId !== consoleId) return c;
        const existingIdx = c.mappings.findIndex((m) => m.action === mapping.action);
        if (existingIdx >= 0) {
          const mappings = [...c.mappings];
          mappings[existingIdx] = mapping;
          return { ...c, mappings };
        }
        return { ...c, mappings: [...c.mappings, mapping] };
      });
    } else {
      newControls = [...current.controls, { consoleId, mappings: [mapping] }];
    }

    const next: AppSettings = { ...current, controls: newControls };
    set({ settings: next });
    await saveSettings(next);
  },

  async resetSettings() {
    set({ settings: DEFAULT_SETTINGS });
    await saveSettings(DEFAULT_SETTINGS);
  },
}));
