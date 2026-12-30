import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { AppLayout } from '@src/components/AppLayout/AppLayout';
import { PageBoundary } from '@src/components/PageBoundary/PageBoundary';

// oxlint-disable-next-line react/only-export-components
const SummaryPage = lazy(() => import('@src/pages/SummaryPage/SummaryPage'));
// oxlint-disable-next-line react/only-export-components
const AlarmListPage = lazy(() => import('@src/pages/AlarmListPage/AlarmListPage'));
// oxlint-disable-next-line react/only-export-components
const AlarmDetailPage = lazy(() => import('@src/pages/AlarmDetailPage/AlarmDetailPage'));
// oxlint-disable-next-line react/only-export-components
const SettingsPage = lazy(() => import('@src/pages/SettingsPage/SettingsPage'));
// oxlint-disable-next-line react/only-export-components
const NotFoundPage = lazy(() => import('@src/pages/NotFoundPage/NotFoundPage'));

export const routeObjects: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: (
          <PageBoundary key="/">
            <SummaryPage />
          </PageBoundary>
        ),
      },
      {
        path: '/alarms',
        element: (
          <PageBoundary key="/alarms">
            <AlarmListPage />
          </PageBoundary>
        ),
      },
      {
        path: '/alarms/:alarmId',
        element: (
          <PageBoundary key="/alarms/:alarmId">
            <AlarmDetailPage />
          </PageBoundary>
        ),
      },
      {
        path: '/settings',
        element: (
          <PageBoundary key="/settings">
            <SettingsPage />
          </PageBoundary>
        ),
      },
      {
        path: '*',
        element: (
          <PageBoundary key="*">
            <NotFoundPage />
          </PageBoundary>
        ),
      },
    ],
  },
];
