import type { Alarm, AlarmsResponse, CreateAlarmInput } from '@src/mock/alarms';
import {
  acknowledgeMockAlarm,
  createMockAlarm,
  fetchMockAlarmById,
  fetchMockAlarms,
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

export function createAlarm(
  input: CreateAlarmInput,
  signal?: AbortSignal,
): Promise<Alarm> {
  return createMockAlarm(input, signal);
}
