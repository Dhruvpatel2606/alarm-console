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
}

// 3. Helper to create a time like "5 minutes ago"
function minutesAgo(minutes: number): string {
  const pastTime = Date.now() - minutes * 60 * 1000;
  return new Date(pastTime).toISOString();
}

// 4. Fake alarm list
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
];
