'use client';
import { useSyncExternalStore } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
const key = 'welcome-to-lyon:arrival:v1';
let snapshot = { checked: [] as string[], ready: false, unavailable: false };
const serverSnapshot = snapshot;
const listeners = new Set<() => void>();
function notify() {
  for (const listener of listeners) listener();
}
function readStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    snapshot = {
      checked: Array.isArray(data)
        ? Array.from(
            new Set(
              data.filter(
                (x: unknown): x is string =>
                  typeof x === 'string' && ['0', '1', '2', '3'].includes(x),
              ),
            ),
          )
        : [],
      ready: true,
      unavailable: false,
    };
  } catch {
    snapshot = { ...snapshot, ready: true, unavailable: true };
  }
  notify();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!snapshot.ready) readStorage();
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) readStorage();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}
function getSnapshot() {
  return snapshot;
}
function getServerSnapshot() {
  return serverSnapshot;
}
function toggle(id: string) {
  const checked = snapshot.checked.includes(id)
    ? snapshot.checked.filter((x) => x !== id)
    : [...snapshot.checked, id];
  snapshot = { ...snapshot, checked };
  try {
    localStorage.setItem(key, JSON.stringify(checked));
  } catch {
    snapshot = { ...snapshot, unavailable: true };
  }
  notify();
}
export function ArrivalChecklist({ locale }: { locale: string }) {
  const fr = locale === 'fr';
  const { checked, ready, unavailable } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const items = fr
    ? [
        'Contacter le service international de mon établissement',
        'Repérer mon campus et mon trajet',
        'Consulter les informations officielles sur mon arrivée',
        'Découvrir une association étudiante',
      ]
    : [
        'Contact my university’s international office',
        'Find my campus and plan my journey',
        'Read the official arrival information',
        'Explore a student association',
      ];
  return (
    <div className="checklist">
      <div className="checklist-title">
        <h3>{fr ? 'Votre première semaine' : 'Your first week'}</h3>
        <output aria-live="polite">{checked.length} / 4</output>
      </div>
      <Progress
        value={checked.length * 25}
        aria-label={fr ? 'Progression de la liste' : 'Checklist progress'}
      />
      <div>
        {items.map((item, i) => (
          <label
            className="check-row"
            data-complete={checked.includes(String(i)) || undefined}
            key={i}
          >
            <Checkbox
              checked={checked.includes(String(i))}
              onCheckedChange={() => toggle(String(i))}
              disabled={!ready}
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
      <p className="small-note">
        {unavailable
          ? fr
            ? 'Le stockage est indisponible. Votre progression est conservée pendant cette visite uniquement.'
            : 'Storage is unavailable. Progress lasts only for this visit.'
          : fr
            ? 'Enregistré uniquement sur cet appareil. Aucun compte nécessaire.'
            : 'Saved only on this device. No account needed.'}
      </p>
    </div>
  );
}
