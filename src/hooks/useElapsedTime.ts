// src/hooks/useElapsedTime.ts
import { useEffect, useState } from "react";
import { formatClock } from "../utils/formatters";

const secondsSince = (timestamp: string | number | Date): number =>
  Math.max(0, Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000));

/**
 * Live HH:MM:SS counter of the time elapsed since `since`.
 * Returns 00:00:00 while there is no timestamp.
 */
export const useElapsedTime = (
  since?: string | number | Date | null,
): string => {
  const [seconds, setSeconds] = useState<number>(() =>
    since ? secondsSince(since) : 0,
  );

  useEffect(() => {
    if (!since) return undefined;

    const tick = () => setSeconds(secondsSince(since));
    tick();
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [since]);

  return formatClock(since ? seconds : 0);
};
