// src/hooks/useDelayedFlag.ts
import { useEffect, useState } from "react";

// Turns true once `active` has held for `delay` ms; turns false immediately.
export const useDelayedFlag = (active: boolean, delay = 150): boolean => {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setElapsed(true), delay);
    return () => {
      clearTimeout(timer);
      setElapsed(false);
    };
  }, [active, delay]);

  return active && elapsed;
};
