import { Button, Empty, Input, Result, Select, Skeleton, Table, Tag, Tooltip, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Link } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { useAlarms } from '@src/hooks/useAlarms';
import type { Alarm, AlarmSeverity } from '@src/mock/alarms';
import type { SeverityFilter } from '@src/store/filtersSlice';
import { useAppStore } from '@src/store/store';
import './AlarmListPage.scss';

// Enable dayjs.fromNow() for relative times like "5 minutes ago"
dayjs.extend(relativeTime);

const SEVERITY_RANK: Record<AlarmSeverity, number> = {
  critical: 4,
  major: 3,
  minor: 2,
  warning: 1,
};

const SEVERITY_COLOR: Record<AlarmSeverity, string> = {
  critical: 'error',
  major: 'warning',
  minor: 'processing',
  warning: 'default',
};

const FILTER_OPTIONS: { label: string; value: SeverityFilter }[] = [
  { label: 'All severities', value: 'all' },
  { label: 'Critical', value: 'critical' },
  { label: 'Major', value: 'major' },
  { label: 'Minor', value: 'minor' },
  { label: 'Warning', value: 'warning' },
];

const COLUMNS: TableColumnsType<Alarm> = [
  {
    title: 'Title',
    dataIndex: 'title',
    key: 'title',
    render: (text: string, record: Alarm) => (
      <Link to={`/alarms/${record.id}`}>{text}</Link>
    ),
  },
  {
    title: 'Source',
    dataIndex: 'source',
    key: 'source',
  },
  {
    title: 'Severity',
    dataIndex: 'severity',
    key: 'severity',
    sorter: (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
    render: (value: AlarmSeverity) => (
      <Tag color={SEVERITY_COLOR[value]}>{value.toUpperCase()}</Tag>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Time',
    dataIndex: 'timestamp',
    key: 'timestamp',
    sorter: (a, b) => dayjs(a.timestamp).valueOf() - dayjs(b.timestamp).valueOf(),
    render: (value: string) => (
      <Tooltip title={dayjs(value).format('YYYY-MM-DD HH:mm:ss')}>
        <span>{dayjs(value).fromNow()}</span>
      </Tooltip>
    ),
  },
];

export default function AlarmListPage() {
  const { data, isLoading, error, retry } = useAlarms();

  // Object selector MUST use useShallow (PDF rule)
  const { severity, search, setSeverity, setSearch } = useAppStore(
    useShallow((state) => ({
      severity: state.severity,
      search: state.search,
      setSeverity: state.setSeverity,
      setSearch: state.setSearch,
    })),
  );

  // 1. Loading state
  if (isLoading) {
    return (
      <section className="nt-alarm-list-page">
        <Typography.Title level={2}>Alarms</Typography.Title>
        <Skeleton active />
      </section>
    );
  }

  // 2. Error state with Retry button
  if (error) {
    return (
      <section className="nt-alarm-list-page">
        <Typography.Title level={2}>Alarms</Typography.Title>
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

  // Apply severity + search filters together
  const filteredAlarms = data.filter((alarm) => {
    const matchesSeverity = severity === 'all' || alarm.severity === severity;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      query === '' ||
      alarm.title.toLowerCase().includes(query) ||
      alarm.source.toLowerCase().includes(query);

    return matchesSeverity && matchesSearch;
  });

  // 3. Empty state (no alarms at all, or nothing matches filters)
  return (
    <section className="nt-alarm-list-page">
      <Typography.Title level={2}>Alarms</Typography.Title>

      <div className="nt-alarm-list-controls">
        <Select<SeverityFilter>
          className="nt-alarm-list-filter"
          value={severity}
          options={FILTER_OPTIONS}
          onChange={setSeverity}
          aria-label="Filter by severity"
        />
        <Input
          className="nt-alarm-list-search"
          placeholder="Search title or source"
          value={search}
          allowClear
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search alarms"
        />
      </div>

      {filteredAlarms.length === 0 ? (
        <Empty description="No matching alarms" />
      ) : (
        <Table<Alarm>
          rowKey="id"
          columns={COLUMNS}
          dataSource={filteredAlarms}
          pagination={false}
        />
      )}
    </section>
  );
}
