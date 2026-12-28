import type { StateCreator } from 'zustand';

export type ThemeMode = 'light' | 'dark';

export interface UiSlice {
  theme: ThemeMode;
  toggleTheme: () => void;
}

// Manages light/dark theme state
export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  theme: 'light',
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),
});
