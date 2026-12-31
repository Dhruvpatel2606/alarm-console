import type { Alarm, CreateAlarmInput } from '@src/mock/alarms';
import type { AlarmsResponse } from '@src/mock/mockApi';
import {
  acknowledgeMockAlarm,
  createMockAlarm,
  fetchMockAlarmById,
  fetchMockAlarms,
  resetDemoAlarms as resetMockDemoAlarms,
} from '@src/mock/mockApi';

export function getAlarms(signal?: AbortSignal): Promise<AlarmsResponse> {
  return fetchMockAlarms(signal);
}

export function getAlarm(id: string, signal?: AbortSignal): Promise<Alarm> {
  return fetchMockAlarmById(id, signal);
}

export function acknowledgeAlarm(id: string, signal?: AbortSignal): Promise<Alarm> {
  return acknowledgeMockAlarm(id, signal);
}

export function createAlarm(input: CreateAlarmInput, signal?: AbortSignal): Promise<Alarm> {
  return createMockAlarm(input, signal);
}

export function resetDemoAlarms(): Alarm[] {
  return resetMockDemoAlarms();
}
