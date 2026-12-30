import type { Alarm, AlarmsResponse, CreateAlarmInput } from './alarms';
import { mockAlarms } from './alarms';
import { CorruptStorageError, parseStoredAlarms } from './storageGuard';

const STORAGE_KEY = 'alarm-console-alarms-v1';
const SEQ_KEY = 'alarm-console-seq-v1';

// Toggle these to test error or empty states
const SHOULD_FAIL = false;
const RETURN_EMPTY = false;

function createAbortError(): DOMException {
  return new DOMException('Request aborted', 'AbortError');
}

// Supports AbortSignal so leaving a page cancels the in-flight mock request
function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    console.info('[mockApi] Request aborted before starting');
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort(): void {
      clearTimeout(timer);
      console.info('[mockApi] Request aborted while in flight');
      reject(createAbortError());
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function getCurrentSeq(): number {
  const raw = localStorage.getItem(SEQ_KEY);
  if (!raw) return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function setCurrentSeq(seq: number): void {
  localStorage.setItem(SEQ_KEY, String(seq));
}

export function loadAlarmsFromStorage(): Alarm[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = mockAlarms.map((item) => ({ ...item }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new CorruptStorageError('Saved alarms data is not valid JSON');
  }

  return parseStoredAlarms(parsed);
}

export function saveAlarmsToStorage(alarms: Alarm[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
}

export function resetDemoAlarms(): Alarm[] {
  const seeded = mockAlarms.map((item) => ({ ...item }));
  saveAlarmsToStorage(seeded);
  setCurrentSeq(0);
  return seeded;
}

export async function fetchMockAlarms(signal?: AbortSignal): Promise<AlarmsResponse> {
  await delay(600, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarms.');
  }

  if (RETURN_EMPTY) {
    return { alarms: [], lastSeq: getCurrentSeq() };
  }

  const alarms = loadAlarmsFromStorage();
  return { alarms, lastSeq: getCurrentSeq() };
}

export async function fetchMockAlarmById(
  id: string,
  signal?: AbortSignal,
): Promise<Alarm> {
  await delay(400, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to load alarm details.');
  }

  const alarms = loadAlarmsFromStorage();
  const alarm = alarms.find((item) => item.id === id);

  if (!alarm) {
    throw new Error('Alarm not found.');
  }

  return alarm;
}

export async function acknowledgeMockAlarm(
  id: string,
  signal?: AbortSignal,
): Promise<Alarm> {
  await delay(450, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to acknowledge alarm.');
  }

  const alarms = loadAlarmsFromStorage();
  const index = alarms.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new Error('Alarm not found.');
  }

  const updated: Alarm = {
    ...alarms[index],
    status: 'acknowledged',
  };

  const next = alarms.map((item, idx) => (idx === index ? updated : item));
  saveAlarmsToStorage(next);

  return updated;
}

export async function createMockAlarm(
  input: CreateAlarmInput,
  signal?: AbortSignal,
): Promise<Alarm> {
  await delay(450, signal);

  if (SHOULD_FAIL) {
    throw new Error('Failed to create alarm.');
  }

  const alarms = loadAlarmsFromStorage();
  const maxId = alarms.reduce((max, item) => {
    const num = Number(item.id);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);

  const created: Alarm = {
    id: String(maxId + 1),
    title: input.title.trim(),
    source: input.assetName.trim(),
    severity: input.severity,
    status: 'active',
    timestamp: new Date().toISOString(),
    description: input.notes?.trim() || `Raised on ${input.assetName.trim()}`,
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
  };

  saveAlarmsToStorage([created, ...alarms]);
  return created;
}
