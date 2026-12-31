import type { Alarm, AlarmSeverity, AlarmStatus } from './alarms';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSeverity(value: unknown): value is AlarmSeverity {
  return value === 'critical' || value === 'major' || value === 'minor' || value === 'warning';
}

function isStatus(value: unknown): value is AlarmStatus {
  return value === 'active' || value === 'acknowledged' || value === 'resolved';
}

function readString(obj: Record<string, unknown>, field: string, index: number): string {
  const val = obj[field];
  if (typeof val !== 'string' || val.trim() === '') {
    throw new Error(`alarms[${index}].${field} must be a non-empty string`);
  }
  return val;
}

// Validates unknown data from localStorage into a safe Alarm[] array
export function parseStoredAlarms(raw: unknown): Alarm[] {
  if (!Array.isArray(raw)) {
    throw new Error('Stored alarms must be an array');
  }

  return raw.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`alarms[${index}] must be an object`);
    }

    if (!isSeverity(item.severity)) {
      throw new Error(`alarms[${index}].severity is "${String(item.severity)}"`);
    }

    if (!isStatus(item.status)) {
      throw new Error(`alarms[${index}].status is "${String(item.status)}"`);
    }

    if (item.notes !== undefined && typeof item.notes !== 'string') {
      throw new Error(`alarms[${index}].notes must be a string`);
    }

    return {
      id: readString(item, 'id', index),
      title: readString(item, 'title', index),
      source: readString(item, 'source', index),
      assetName: readString(item, 'assetName', index),
      severity: item.severity,
      status: item.status,
      timestamp: readString(item, 'timestamp', index),
      description: readString(item, 'description', index),
      notes: item.notes,
    };
  });
}
