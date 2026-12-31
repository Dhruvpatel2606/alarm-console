import type { Alarm, CreateAlarmInput } from './alarms';
import { mockAlarms } from './alarms';
import { parseStoredAlarms } from './storageGuard';

const STORAGE_KEY = 'nt_alarms_v1';

// Toggle these flags to test error or empty states
const SHOULD_FAIL = false;
const RETURN_EMPTY = false;

export interface AlarmsResponse {
  alarms: Alarm[];
  lastSeq: number;
}

let currentSeq = 0;

export function getCurrentSeq(): number {
  return currentSeq;
}

export function setCurrentSeq(nextSeq: number): void {
  currentSeq = nextSeq;
}

// Delay helper that supports request cancellation via AbortSignal
function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    console.warn('Mock request aborted before start');
    return Promise.reject(new DOMException('Request aborted', 'AbortError'));
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort(): void {
      clearTimeout(timer);
      console.warn('Mock request aborted while loading');
      reject(new DOMException('Request aborted', 'AbortError'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

// Reads and validates alarms from localStorage (seeds defaults if empty)
export function readStoredAlarms(): Alarm[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockAlarms));
    return [...mockAlarms];
  }

  const parsed: unknown = JSON.parse(raw);
  return parseStoredAlarms(parsed);
}

export function writeStoredAlarms(alarms: Alarm[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
}

export function resetDemoAlarms(): Alarm[] {
  const fresh = [...mockAlarms];
  writeStoredAlarms(fresh);
  return fresh;
}

export async function fetchMockAlarms(signal?: AbortSignal): Promise<AlarmsResponse> {
  await delay(600, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarms.');
  }

  if (RETURN_EMPTY) {
    return { alarms: [], lastSeq: currentSeq };
  }

  return { alarms: readStoredAlarms(), lastSeq: currentSeq };
}

export async function fetchMockAlarmById(id: string, signal?: AbortSignal): Promise<Alarm> {
  await delay(400, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarm details.');
  }

  const alarms = readStoredAlarms();
  const alarm = alarms.find((item) => item.id === id);

  if (!alarm) {
    throw new Error('Alarm not found.');
  }

  return alarm;
}

export async function acknowledgeMockAlarm(id: string, signal?: AbortSignal): Promise<Alarm> {
  await delay(500, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to acknowledge alarm.');
  }

  const alarms = readStoredAlarms();
  const index = alarms.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new Error('Alarm not found.');
  }

  const existing = alarms[index];
  const updated: Alarm = {
    ...existing,
    status: 'acknowledged',
  };

  const nextAlarms = alarms.map((item) => (item.id === id ? updated : item));
  writeStoredAlarms(nextAlarms);
  return updated;
}

export async function createMockAlarm(
  input: CreateAlarmInput,
  signal?: AbortSignal,
): Promise<Alarm> {
  await delay(500, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to create alarm.');
  }

  const alarms = readStoredAlarms();
  const newAlarm: Alarm = {
    id: String(Date.now()),
    title: input.title.trim(),
    source: input.assetName.trim(),
    assetName: input.assetName.trim(),
    severity: input.severity,
    status: 'active',
    timestamp: new Date().toISOString(),
    description: input.notes?.trim() || `Raised on ${input.assetName.trim()}`,
    notes: input.notes?.trim() || undefined,
  };

  writeStoredAlarms([newAlarm, ...alarms]);
  return newAlarm;
}
