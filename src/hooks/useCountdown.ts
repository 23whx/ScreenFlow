import { useEffect, useState } from 'react';

export function useCountdown(targetTimestamp: number | null): number {
  const [remaining, setRemaining] = useState<number>(
    targetTimestamp ? Math.max(0, targetTimestamp - Date.now()) : 0,
  );

  useEffect(() => {
    if (!targetTimestamp) {
      setRemaining(0);
      return;
    }
    const id = window.setInterval(() => {
      setRemaining(Math.max(0, targetTimestamp - Date.now()));
    }, 200);
    return () => window.clearInterval(id);
  }, [targetTimestamp]);

  return remaining;
}


