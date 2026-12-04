import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { minutesSince } from '../utils/format';

export function useTimer(createdAt) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const interval = setInterval(refresh, 15000);
    const subscription = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [createdAt]);

  return minutesSince(createdAt, now);
}
