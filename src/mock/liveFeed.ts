import type { Alarm, AlarmSeverity } from './alarms';
import {
  getCurrentSeq,
  loadAlarmsFromStorage,
  saveAlarmsToStorage,
  setCurrentSeq,
} from './mockApi';

export type LiveAlarmEvent =
  | { type: 'new'; seq: number; alarm: Alarm }
  | { type: 'updated'; seq: number; alarm: Alarm }
  | { type: 'cleared'; seq: number; alarmId: string };

const SAMPLE_TITLES: readonly string[] = [
  'High error rate on checkout',
  'Worker queue depth rising',
  'Replica lag above threshold',
  'TLS handshake latency spike',
  'Node heartbeat delayed',
];

const SAMPLE_ASSETS: readonly string[] = [
  'checkout-svc',
  'queue-worker-2',
  'db-replica-1',
  'edge-proxy-2',
  'node-west-4',
];

const SEVERITIES: readonly AlarmSeverity[] = ['critical', 'major', 'minor', 'warning'];

function randomItem<T>(items: readonly T[]): T {
  const index = Math.floor(Math.random() * items.length);
  return items[index];
}

function generateNextEvent(): LiveAlarmEvent | null {
  let alarms: Alarm[];
  try {
    alarms = loadAlarmsFromStorage();
  } catch {
    return null;
  }

  const nextSeq = getCurrentSeq() + 1;
  setCurrentSeq(nextSeq);

  const roll = Math.random();
  let event: LiveAlarmEvent;

  if (roll < 0.45 || alarms.length === 0) {
    const maxId = alarms.reduce((max, item) => {
      const num = Number(item.id);
      return Number.isFinite(num) && num > max ? num : max;
    }, 0);
    const asset = randomItem(SAMPLE_ASSETS);
    const alarm: Alarm = {
      id: String(maxId + 1),
      title: randomItem(SAMPLE_TITLES),
      source: asset,
      severity: randomItem(SEVERITIES),
      status: 'active',
      timestamp: new Date().toISOString(),
      description: `Live alert detected on ${asset}.`,
    };
    saveAlarmsToStorage([alarm, ...alarms]);
    event = { type: 'new', seq: nextSeq, alarm };
  } else if (roll < 0.8) {
    const target = randomItem(alarms);
    const updated: Alarm = {
      ...target,
      status: target.status === 'active' ? 'acknowledged' : 'resolved',
      timestamp: new Date().toISOString(),
    };
    saveAlarmsToStorage(alarms.map((a) => (a.id === target.id ? updated : a)));
    event = { type: 'updated', seq: nextSeq, alarm: updated };
  } else {
    const target = randomItem(alarms);
    saveAlarmsToStorage(alarms.filter((a) => a.id !== target.id));
    event = { type: 'cleared', seq: nextSeq, alarmId: target.id };
  }

  // Intentionally skip ~1 in 20 events so consumers experience and recover from seq gaps
  if (Math.random() < 0.05) {
    console.info('[liveFeed] Intentionally skipped delivering seq', nextSeq);
    return null;
  }

  return event;
}

// Emits an event every 2-5 seconds and returns an unsubscribe function
export function subscribe(onEvent: (event: LiveAlarmEvent) => void): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let active = true;

  function scheduleNext(): void {
    if (!active) return;
    const waitMs = 2000 + Math.floor(Math.random() * 3000);
    timer = setTimeout(() => {
      if (!active) return;
      const event = generateNextEvent();
      if (event) {
        onEvent(event);
      }
      scheduleNext();
    }, waitMs);
  }

  scheduleNext();

  return () => {
    active = false;
    if (timer !== null) {
      clearTimeout(timer);
    }
  };
}
