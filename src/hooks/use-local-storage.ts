"use client";

import { useState, useEffect, useCallback, useRef } from "react";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const item = window.localStorage.getItem(key);
    if (item === null) {
      return fallback;
    }
    return JSON.parse(item) as T;
  } catch {
    // Corrupted or invalid JSON — fall back
    return fallback;
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // Always start with initialValue so the first client render matches SSR
  // and avoids React hydration mismatch warnings.
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Track whether we have hydrated from localStorage.
  const initialized = useRef(false);

  // A single combined effect handles both hydration (first run) and
  // persistence (subsequent runs). This prevents the sync logic from
  // overwriting localStorage with `initialValue` before hydration completes.
  useEffect(() => {
    if (!initialized.current) {
      // First run after mount: read persisted value from localStorage.
      initialized.current = true;
      const persisted = readStorage(key, initialValue);
      // setStoredValue is a no-op if the value is referentially equal,
      // and for primitive initialValues React also bails out.
      setStoredValue(persisted);
      return;
    }

    // Subsequent runs: sync current state to localStorage.
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // localStorage may be full or unavailable — silently ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, storedValue]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        return nextValue;
      });
    },
    []
  );

  return [storedValue, setValue];
}
