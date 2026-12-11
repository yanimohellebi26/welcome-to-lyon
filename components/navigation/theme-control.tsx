'use client';
import { useSyncExternalStore } from 'react';
import { SunMoon } from 'lucide-react';
const subscribe = (callback: () => void) => {
  window.addEventListener('lyon-theme', callback);
  return () => window.removeEventListener('lyon-theme', callback);
};
const snapshot = () => document.documentElement.dataset.appearance || 'auto';
export function ThemeControl({ locale }: { locale: string }) {
  const appearance = useSyncExternalStore(subscribe, snapshot, () => 'auto');
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const fr = locale === 'fr';
  return (
    <label className="theme-control">
      <SunMoon size={18} aria-hidden="true" />
      <span className="sr-only">
        {fr ? 'Apparence du site' : 'Site appearance'}
      </span>
      <select
        disabled={!ready}
        value={appearance}
        onChange={(event) => {
          const value = event.currentTarget.value;
          document.documentElement.dataset.appearance = value;
          document.cookie = `lyon-appearance=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
          window.dispatchEvent(new Event('lyon-theme'));
        }}
      >
        <option value="auto">{fr ? 'Auto' : 'Auto'}</option>
        <option value="light">{fr ? 'Clair' : 'Light'}</option>
        <option value="dark">{fr ? 'Sombre' : 'Dark'}</option>
      </select>
    </label>
  );
}
