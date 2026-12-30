import type { Alarm, AlarmSeverity, AlarmStatus } from './alarms';

export class CorruptStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CorruptStorageError';
  }
}

const VALID_SEVERITIES: readonly string[] = ['critical', 'major', 'minor', 'warning'];
const VALID_STATUSES: readonly string[] = ['active', 'acknowledged', 'resolved'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSeverity(value: unknown): value is AlarmSeverity {
  return typeof value === 'string' && VALID_SEVERITIES.includes(value);
}

function isStatus(value: unknown): value is AlarmStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value);
}

function validateAlarm(item: unknown, index: number): Alarm {
  if (!isRecord(item)) {
    throw new CorruptStorageError(`alarms[${index}] must be an object`);
  }

  const stringFields = ['id', 'title', 'source', 'timestamp', 'description'] as const;
  for (const field of stringFields) {
    const val = item[field];
    if (typeof val !== 'string' || val.trim() === '') {
      throw new CorruptStorageError(
        `alarms[${index}].${field} is ${JSON.stringify(val)} (expected non-empty string)`,
      );
    }
  }

  if (!isSeverity(item.severity)) {
    throw new CorruptStorageError(
      `alarms[${index}].severity is ${JSON.stringify(item.severity)}`,
    );
  }

  if (!isStatus(item.status)) {
    throw new CorruptStorageError(
      `alarms[${index}].status is ${JSON.stringify(item.status)}`,
    );
  }

  if (item.notes !== undefined && typeof item.notes !== 'string') {
    throw new CorruptStorageError(
      `alarms[${index}].notes is ${JSON.stringify(item.notes)} (expected string)`,
    );
  }

  const id = item.id;
  const title = item.title;
  const source = item.source;
  const timestamp = item.timestamp;
  const description = item.description;

  if (
    typeof id !== 'string' ||
    typeof title !== 'string' ||
    typeof source !== 'string' ||
    typeof timestamp !== 'string' ||
    typeof description !== 'string'
  ) {
    throw new CorruptStorageError(`alarms[${index}] has invalid string fields`);
  }

  const alarm: Alarm = {
    id,
    title,
    source,
    severity: item.severity,
    status: item.status,
    timestamp,
    description,
  };

  if (typeof item.notes === 'string') {
    alarm.notes = item.notes;
  }

  return alarm;
}

// Type guard entry point: unknown in -> validated Alarm[] out (never returns partial data)
export function parseStoredAlarms(raw: unknown): Alarm[] {
  if (!Array.isArray(raw)) {
    throw new CorruptStorageError('alarms must be an array');
  }

  return raw.map((item, index) => validateAlarm(item, index));
}
