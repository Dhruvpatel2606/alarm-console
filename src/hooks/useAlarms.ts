import { useEffect, useState } from 'react';
import type { Alarm } from '@src/mock/alarms';
import { getAlarms } from '@src/services/alarmService';

interface UseAlarmsResult {
  data: Alarm[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

export function useAlarms(): UseAlarmsResult {
  const [data, setData] = useState<Alarm[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    // 1. Track whether the component is still on screen
    let isMounted = true;

    async function loadAlarms(): Promise<void> {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getAlarms();
        if (isMounted) {
          setData(result.alarms);
        }
      } catch (err) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Failed to load alarms.';
          setError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadAlarms();

    // 2. Runs when the user leaves the page (unmount) or before retry re-runs
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  function retry(): void {
    setReloadKey((count) => count + 1);
  }

  return { data, isLoading, error, retry };
}
