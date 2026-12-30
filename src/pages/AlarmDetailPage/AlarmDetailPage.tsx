import { useEffect, useState } from 'react';
import { Button, Card, Descriptions, Empty, Result, Skeleton, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { Link, useParams } from 'react-router';
import type { Alarm, AlarmSeverity } from '@src/mock/alarms';
import { getAlarm } from '@src/services/alarmService';
import './AlarmDetailPage.scss';

const SEVERITY_COLOR: Record<AlarmSeverity, string> = {
  critical: 'error',
  major: 'warning',
  minor: 'processing',
  warning: 'default',
};

export default function AlarmDetailPage() {
  const { alarmId } = useParams<{ alarmId: string }>();

  const [alarm, setAlarm] = useState<Alarm | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    async function loadAlarm(): Promise<void> {
      if (!alarmId) {
        setIsLoading(false);
        setAlarm(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await getAlarm(alarmId);
        if (isMounted) {
          setAlarm(result);
        }
      } catch (err) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Failed to load alarm.';
          setError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadAlarm();

    return () => {
      isMounted = false;
    };
  }, [alarmId, reloadKey]);

  function retry(): void {
    setReloadKey((count) => count + 1);
  }

  const backLink = (
    <Link className="nt-alarm-detail-back" to="/alarms">
      ← Back to alarms
    </Link>
  );

  // 1. Loading state
  if (isLoading) {
    return (
      <section className="nt-alarm-detail-page">
        {backLink}
        <Typography.Title level={2}>Alarm Details</Typography.Title>
        <Skeleton active />
      </section>
    );
  }

  // 2. Error state with Retry button
  if (error) {
    return (
      <section className="nt-alarm-detail-page">
        {backLink}
        <Typography.Title level={2}>Alarm Details</Typography.Title>
        <Result
          status="error"
          title="Could not load alarm"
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
  if (!alarm) {
    return (
      <section className="nt-alarm-detail-page">
        {backLink}
        <Typography.Title level={2}>Alarm Details</Typography.Title>
        <Empty description="Alarm not found" />
      </section>
    );
  }

  // 4. Success state — show every field
  return (
    <section className="nt-alarm-detail-page">
      {backLink}
      <Typography.Title level={2}>{alarm.title}</Typography.Title>

      <Card>
        <Descriptions bordered column={1}>
          <Descriptions.Item label="ID">{alarm.id}</Descriptions.Item>
          <Descriptions.Item label="Title">{alarm.title}</Descriptions.Item>
          <Descriptions.Item label="Source">{alarm.source}</Descriptions.Item>
          <Descriptions.Item label="Severity">
            <Tag color={SEVERITY_COLOR[alarm.severity]}>
              {alarm.severity.toUpperCase()}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Status">{alarm.status}</Descriptions.Item>
          <Descriptions.Item label="Time">
            {dayjs(alarm.timestamp).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          <Descriptions.Item label="Description">{alarm.description}</Descriptions.Item>
        </Descriptions>
      </Card>
    </section>
  );
}
