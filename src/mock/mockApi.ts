import type { Alarm } from './alarms';
import { mockAlarms } from './alarms';

// 1. Toggle these to true when you want to test error or empty states
const SHOULD_FAIL = false;
const RETURN_EMPTY = false;

// 2. Helper to fake a slow server response
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 3. Get all alarms
export async function fetchMockAlarms(): Promise<Alarm[]> {
  await delay(600);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarms.');
  }

  if (RETURN_EMPTY) {
    return [];
  }

  return mockAlarms;
}

// 4. Get one alarm by its ID
export async function fetchMockAlarmById(id: string): Promise<Alarm> {
  await delay(400);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarm details.');
  }

  const alarm = mockAlarms.find((item) => item.id === id);

  if (!alarm) {
    throw new Error('Alarm not found.');
  }

  return alarm;
}
