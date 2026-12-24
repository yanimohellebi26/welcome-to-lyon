'use client';
import { useSyncExternalStore } from 'react';
import { allSteps, type Profile } from '@/lib/arrival/steps';

const key = 'welcome-to-lyon:arrival:v2';
type State = {
  profile: Profile;
  done: string[];
  ready: boolean;
  unavailable: boolean;
};
const server: State = {
  profile: { origin: '', arrival: '' },
  done: [],
  ready: false,
  unavailable: false,
};
let state = server;
const listeners = new Set<() => void>();
function emit() {
  for (const fn of listeners) fn();
}
const known = new Set(allSteps.map((s) => s.id));
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}') as Partial<{
      origin: unknown;
      arrival: unknown;
      done: unknown;
    }>;
    state = {
      profile: {
        origin:
          data.origin === 'eu' || data.origin === 'non-eu' ? data.origin : '',
        arrival:
          typeof data.arrival === 'string' &&
          /^20\d\d-\d\d-\d\d$/.test(data.arrival) &&
          Number.isFinite(Date.parse(data.arrival))
            ? data.arrival
            : '',
      },
      done: Array.isArray(data.done)
        ? data.done.filter((x): x is string => known.has(x as string))
        : [],
      ready: true,
      unavailable: false,
    };
  } catch {
    state = { ...state, ready: true, unavailable: true };
  }
  emit();
}
function write(next: Partial<State>) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ ...state.profile, done: state.done }),
    );
  } catch {
    state = { ...state, unavailable: true };
  }
  emit();
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!state.ready) read();
  const changed = (e: StorageEvent) => {
    if (e.key === key || e.key === null) read();
  };
  window.addEventListener('storage', changed);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', changed);
  };
}
export const useArrival = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => server,
  );
export const setProfile = (change: Partial<Profile>) =>
  write({ profile: { ...state.profile, ...change } });
export const toggleStep = (id: string) =>
  write({
    done: state.done.includes(id)
      ? state.done.filter((x) => x !== id)
      : [...state.done, id],
  });
