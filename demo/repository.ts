// Read-only stand-in for lib/events/repository.ts in the public site.
import snapshot from '../data/snapshot.json';
import { matches, upcoming, type EventRecord } from '../lib/events/domain.ts';
import { matchesPeriod, startingFirst } from '../lib/events/period.ts';

const events = snapshot.events as EventRecord[];

export async function listEvents(
  q = '',
  category = '',
  free = false,
  source = '',
  period = '',
) {
  const now = new Date();
  return startingFirst(
    events.filter(
      (e) =>
        (!source || e.sourceId === source) &&
        upcoming(e, now) &&
        matches(e, q, category, free) &&
        matchesPeriod(e, period),
    ),
    now,
  );
}
export async function resolveEvent(id: string) {
  const event = events.find((e) => e.id === id);
  return event ? { event, mergedInto: null as string | null } : null;
}
export async function findEvent(id: string) {
  return (await resolveEvent(id))?.event ?? null;
}
