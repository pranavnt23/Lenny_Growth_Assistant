import { create } from "zustand";
import { LLMSetting } from "@/types";

interface SettingsState {
  settings: LLMSetting | null;
  setSettings: (settings: LLMSetting | null) => void;
  updateSettings: (partial: Partial<LLMSetting>) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  setSettings: (settings) => set({ settings }),
  updateSettings: (partial) =>
    set((state) => ({
      settings: state.settings ? { ...state.settings, ...partial } : null,
    })),
}));
