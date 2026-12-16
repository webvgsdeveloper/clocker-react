// src/hooks/usePersistentState.ts
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export const SIDEBAR_STORAGE_KEY = "clocker.sidebarCollapsed";

// useState that survives reloads through localStorage.
export const usePersistentState = <T>(
  key: string,
  initialValue: T,
): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initialValue : (JSON.parse(stored) as T);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private mode); the value just won't persist.
    }
  }, [key, value]);

  return [value, setValue];
};
