import { useMemo, useSyncExternalStore } from "react";

export type SessionUser = { name: string };

const STORAGE_KEY = "av_user";
const DEFAULT_NAME = "PLAYER1";
const MAX_NAME_LENGTH = 10;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

/** The "storage" event covers other tabs; `listeners` covers this one. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Raw JSON, so the snapshot stays stable between renders. */
function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** A corrupt value counts as no session. */
function parse(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === "object" &&
      value !== null &&
      "name" in value &&
      typeof value.name === "string" &&
      value.name !== ""
    ) {
      return { name: value.name };
    }
  } catch {}
  return null;
}

export function readSession(): SessionUser | null {
  return parse(readRaw());
}

/** Stores the name in uppercase, cut to 10 characters. An empty name becomes PLAYER1. */
export function saveSession(name: string) {
  const user: SessionUser = {
    name: (name.trim() || DEFAULT_NAME).toUpperCase().slice(0, MAX_NAME_LENGTH),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Storage is blocked: the visitor stays a guest.
  }
  notify();
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked: there is no session to clear.
  }
  notify();
}

/** Current user, or null for guests and during server rendering. */
export function useSession(): SessionUser | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => parse(raw), [raw]);
}
