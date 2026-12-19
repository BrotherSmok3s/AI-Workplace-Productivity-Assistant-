import { useSyncExternalStore } from "react";

/**
 * A value kept in this browser's storage and shared by every component that reads it.
 * The server and the first client render see `fallback`, so pages hydrate cleanly.
 */
export function createLocalStore<T>(key: string, fallback: T, isValid: (v: unknown) => boolean) {
  let cache = fallback;
  let loaded = false;
  const listeners = new Set<() => void>();

  const get = (): T => {
    if (!loaded) {
      loaded = true;
      cache = fallback;
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const value: unknown = JSON.parse(raw);
          if (isValid(value)) cache = value as T;
        }
      } catch {
        cache = fallback;
      }
    }
    return cache;
  };

  const set = (next: T) => {
    cache = next;
    loaded = true;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage full or blocked: the value still lives for this visit.
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        loaded = false;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    get,
    set,
    update: (fn: (previous: T) => T) => set(fn(get())),
    useValue: () => useSyncExternalStore(subscribe, get, () => fallback),
  };
}
