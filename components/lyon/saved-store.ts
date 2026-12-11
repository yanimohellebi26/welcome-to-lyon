'use client';
import { useSyncExternalStore } from 'react';
import { validIds, maxSaved } from '@/lib/saved/ids';
const key = 'welcome-to-lyon:saved-events:v1';
let state = { ids: [] as string[], ready: false, unavailable: false };
const server = state;
const listeners = new Set<() => void>();
const emit = () => {
  for (const fn of listeners) fn();
};
function read() {
  try {
    state = {
      ids: validIds(JSON.parse(localStorage.getItem(key) || '[]')),
      ready: true,
      unavailable: false,
    };
  } catch {
    state = { ...state, ready: true, unavailable: true };
  }
  emit();
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  if ((!state.ready || listeners.size === 1) && !state.unavailable) read();
  const changed = (e: StorageEvent) => {
    if (e.key === key || e.key === null) read();
  };
  window.addEventListener('storage', changed);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', changed);
  };
}
const snapshot = () => state;
const serverSnapshot = () => server;
export function useSaved() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
export function toggleSaved(id: string) {
  if (!validIds([id]).length) return false;
  if (!state.ids.includes(id) && state.ids.length >= maxSaved) return false;
  state = {
    ...state,
    ids: state.ids.includes(id)
      ? state.ids.filter((x) => x !== id)
      : [...state.ids, id],
  };
  try {
    localStorage.setItem(key, JSON.stringify(state.ids));
  } catch {
    state = { ...state, unavailable: true };
  }
  emit();
  return true;
}
