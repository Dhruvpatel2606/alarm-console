import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { AppLayout } from '@src/components/AppLayout/AppLayout';
import { PageBoundary } from '@src/components/PageBoundary/PageBoundary';

// oxlint-disable-next-line react/only-export-components
const SummaryPage = lazy(() => import('@src/pages/SummaryPage/SummaryPage'));
// oxlint-disable-next-line react/only-export-components
const AlarmListPage = lazy(() => import('@src/pages/AlarmListPage/AlarmListPage'));
// oxlint-disable-next-line react/only-export-components
const SettingsPage = lazy(() => import('@src/pages/SettingsPage/SettingsPage'));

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
        path: '/settings',
        element: (
          <PageBoundary key="/settings">
            <SettingsPage />
          </PageBoundary>
        ),
      },
    ],
  },
];
