import type { StateCreator } from 'zustand';
import type { AlarmSeverity } from '@src/mock/alarms';

export type SeverityFilter = AlarmSeverity | 'all';

export interface FiltersSlice {
  severity: SeverityFilter;
  search: string;
  setSeverity: (severity: SeverityFilter) => void;
  setSearch: (search: string) => void;
}

// Keeps the user's last-used list filters (never stores alarm data)
export const createFiltersSlice: StateCreator<FiltersSlice> = (set) => ({
  severity: 'all',
  search: '',
  setSeverity: (severity) => set({ severity }),
  setSearch: (search) => set({ search }),
});
