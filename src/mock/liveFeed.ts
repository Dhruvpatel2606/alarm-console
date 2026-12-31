import type { Alarm, AlarmSeverity } from './alarms';
import {
  getCurrentSeq,
  readStoredAlarms,
  setCurrentSeq,
  writeStoredAlarms,
} from './mockApi';

export type LiveAlarmEvent =
  | { type: 'new'; seq: number; alarm: Alarm }
  | { type: 'updated'; seq: number; alarm: Alarm }
  | { type: 'cleared'; seq: number; id: string };

const SAMPLE_ASSETS = ['auth-api-1', 'db-primary', 'cache-02', 'edge-proxy', 'billing-svc'];
const SAMPLE_TITLES = [
  'Connection spike detected',
  'High memory pressure',
  'Request queue growing',
  'Disk latency elevated',
  'Health check timeout',
];
const SEVERITIES: AlarmSeverity[] = ['critical', 'major', 'minor', 'warning'];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function buildNextEvent(nextSeq: number): LiveAlarmEvent | null {
  try {
    const alarms = readStoredAlarms();
    const roll = Math.random();

    // 1. Create a new alarm (~45% of events or when list is small)
    if (roll < 0.45 || alarms.length < 3) {
      const asset = pickRandom(SAMPLE_ASSETS);
      const newAlarm: Alarm = {
        id: `${Date.now()}-${nextSeq}`,
        title: pickRandom(SAMPLE_TITLES),
        source: asset,
        assetName: asset,
        severity: pickRandom(SEVERITIES),
        status: 'active',
        timestamp: new Date().toISOString(),
        description: `Live event #${nextSeq} reported by ${asset}.`,
      };
      writeStoredAlarms([newAlarm, ...alarms]);
      return { type: 'new', seq: nextSeq, alarm: newAlarm };
    }

    // 2. Update an existing active alarm to acknowledged (~35%)
    const active = alarms.filter((a) => a.status === 'active');
    if (roll < 0.8 && active.length > 0) {
      const target = pickRandom(active);
      const updated: Alarm = { ...target, status: 'acknowledged' };
      writeStoredAlarms(alarms.map((a) => (a.id === target.id ? updated : a)));
      return { type: 'updated', seq: nextSeq, alarm: updated };
    }

    // 3. Clear (resolve & remove) an older alarm (~20%)
    const target = alarms[alarms.length - 1];
    writeStoredAlarms(alarms.filter((a) => a.id !== target.id));
    return { type: 'cleared', seq: nextSeq, id: target.id };
  } catch {
    // Skip emitting if localStorage was intentionally corrupted for testing
    return null;
  }
}

// Emits a live event every 2-5 seconds; skips ~1 in 20 events on purpose to create a seq gap
export function subscribe(onEvent: (event: LiveAlarmEvent) => void): () => void {
  let active = true;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  function scheduleNext(): void {
    if (!active) return;
    const delayMs = 2000 + Math.floor(Math.random() * 3000);

    timerId = setTimeout(() => {
      if (!active) return;

      const nextSeq = getCurrentSeq() + 1;
      setCurrentSeq(nextSeq);
      const event = buildNextEvent(nextSeq);

      if (event) {
        const shouldSkip = Math.random() < 0.05; // ~1 in 20 skipped intentionally
        if (shouldSkip) {
          console.warn(`LiveFeed intentionally skipped event seq=${nextSeq} (gap created)`);
        } else {
          onEvent(event);
        }
      }

      scheduleNext();
    }, delayMs);
  }

  scheduleNext();

  return () => {
    active = false;
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  };
}
