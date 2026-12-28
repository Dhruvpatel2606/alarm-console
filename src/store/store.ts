import { create } from 'zustand';
import type { FiltersSlice } from './filtersSlice';
import { createFiltersSlice } from './filtersSlice';
import type { UiSlice } from './uiSlice';
import { createUiSlice } from './uiSlice';

// Combines UiSlice and FiltersSlice into one store type
export type AppState = UiSlice & FiltersSlice;

// Merges both slices into a single Zustand store
export const useAppStore = create<AppState>()((...args) => ({
  ...createUiSlice(...args),
  ...createFiltersSlice(...args),
}));
