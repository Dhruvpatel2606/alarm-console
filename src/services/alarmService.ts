import type { Alarm } from '@src/mock/alarms';
import { fetchMockAlarmById, fetchMockAlarms } from '@src/mock/mockApi';

// Get all alarms
export function getAlarms(): Promise<Alarm[]> {
  return fetchMockAlarms();
}

// Get one alarm by ID
export function getAlarm(id: string): Promise<Alarm> {
  return fetchMockAlarmById(id);
}
