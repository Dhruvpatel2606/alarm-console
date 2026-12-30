// 1. Only these words are allowed for severity and status
export type AlarmSeverity = 'critical' | 'major' | 'minor' | 'warning';
export type AlarmStatus = 'active' | 'acknowledged' | 'resolved';

// 2. Every alarm object must have these exact fields
export interface Alarm {
  id: string;
  title: string;
  source: string;
  severity: AlarmSeverity;
  status: AlarmStatus;
  timestamp: string;
  description: string;
  notes?: string;
}

export interface CreateAlarmInput {
  title: string;
  severity: AlarmSeverity;
  assetName: string;
  notes?: string;
}

export interface AlarmsResponse {
  alarms: Alarm[];
  lastSeq: number;
}

// 3. Helper to create a time like "5 minutes ago"
function minutesAgo(minutes: number): string {
  const pastTime = Date.now() - minutes * 60 * 1000;
  return new Date(pastTime).toISOString();
}

// 4. Default demo alarm list
export const mockAlarms: Alarm[] = [
  {
    id: '1',
    title: 'Database is full',
    source: 'db-1',
    severity: 'critical',
    status: 'active',
    timestamp: minutesAgo(3),
    description: 'No free database connections left.',
  },
  {
    id: '2',
    title: 'CPU usage is high',
    source: 'server-2',
    severity: 'major',
    status: 'acknowledged',
    timestamp: minutesAgo(15),
    description: 'CPU stayed above 95% for 10 minutes.',
  },
  {
    id: '3',
    title: 'Slow response time',
    source: 'api-1',
    severity: 'minor',
    status: 'active',
    timestamp: minutesAgo(45),
    description: 'API responses are slower than normal.',
  },
  {
    id: '4',
    title: 'Certificate expiring soon',
    source: 'proxy-1',
    severity: 'warning',
    status: 'resolved',
    timestamp: minutesAgo(120),
    description: 'SSL certificate expires in 14 days.',
  },
  {
    id: '5',
    title: 'Memory leak detected',
    source: 'worker-3',
    severity: 'critical',
    status: 'active',
    timestamp: minutesAgo(8),
    description: 'Heap memory usage crossed 92% and keeps climbing.',
  },
  {
    id: '6',
    title: 'Disk space running low',
    source: 'storage-1',
    severity: 'major',
    status: 'active',
    timestamp: minutesAgo(32),
    description: 'Only 9% free disk space left on /var/log.',
  },
  {
    id: '7',
    title: 'Cache miss rate elevated',
    source: 'redis-1',
    severity: 'warning',
    status: 'acknowledged',
    timestamp: minutesAgo(75),
    description: 'Cache hit ratio dropped from 95% to 68%.',
  },
  {
    id: '8',
    title: 'Scheduled backup delayed',
    source: 'backup-job',
    severity: 'warning',
    status: 'resolved',
    timestamp: minutesAgo(210),
    description: 'Nightly backup started 20 minutes behind schedule.',
  },
  {
    id: '9',
    title: 'Authentication service unreachable',
    source: 'auth-api-1',
    severity: 'critical',
    status: 'active',
    timestamp: minutesAgo(1),
    description: 'Login requests are returning 503 Service Unavailable.',
  },
  {
    id: '10',
    title: 'Deprecated API version in use',
    source: 'gateway-2',
    severity: 'warning',
    status: 'acknowledged',
    timestamp: minutesAgo(360),
    description: 'Client traffic still hitting v1 endpoint scheduled for removal.',
  },
];
