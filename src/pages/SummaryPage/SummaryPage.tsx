import { Button, Card, Empty, Result, Skeleton, Typography } from 'antd';
import { useAlarms } from '@src/hooks/useAlarms';
import type { AlarmSeverity } from '@src/mock/alarms';
import './SummaryPage.scss';

const SEVERITIES: AlarmSeverity[] = ['critical', 'major', 'minor', 'warning'];

export default function SummaryPage() {
  const { data, isLoading, error, retry } = useAlarms();

  // 1. Loading state
  if (isLoading) {
    return (
      <section className="nt-summary-page">
        <Typography.Title level={2}>Summary</Typography.Title>
        <Skeleton active />
      </section>
    );
  }

  // 2. Error state with Retry button
  if (error) {
    return (
      <section className="nt-summary-page">
        <Typography.Title level={2}>Summary</Typography.Title>
        <Result
          status="error"
          title="Could not load alarms"
          subTitle={error}
          extra={
            <Button type="primary" onClick={retry}>
              Retry
            </Button>
          }
        />
      </section>
    );
  }

  // 3. Empty state
  if (data.length === 0) {
    return (
      <section className="nt-summary-page">
        <Typography.Title level={2}>Summary</Typography.Title>
        <Empty description="No alarms found" />
      </section>
    );
  }

  // 4. Success state — count alarms for each severity
  return (
    <section className="nt-summary-page">
      <Typography.Title level={2}>Summary</Typography.Title>

      <div className="nt-summary-grid">
        {SEVERITIES.map((severity) => {
          const count = data.filter((alarm) => alarm.severity === severity).length;

          return (
            <Card key={severity} title={severity.toUpperCase()}>
              <Typography.Title level={3}>{count}</Typography.Title>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
