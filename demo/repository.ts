// Read-only stand-in for lib/events/repository.ts in the public site.
import snapshot from '../data/snapshot.json';
import { matches, type EventRecord } from '../lib/events/domain.ts';
import { nextSession, startingFirst } from '../lib/events/period.ts';

const events = snapshot.events as EventRecord[];

export async function listEvents(
  q = '',
  category = '',
  free = false,
  source = '',
  period = '',
) {
  const now = new Date();
  const found = events
    .filter(
      (e) =>
        (!source || e.sourceId === source) && matches(e, q, category, free),
    )
    .map((e) => nextSession(e, period, now))
    .filter((e) => e !== null)
    .sort((a, b) => a.start.localeCompare(b.start));
  return startingFirst(found, now);
}
export async function resolveEvent(id: string) {
  const event = events.find((e) => e.id === id);
  return event
    ? {
        event: nextSession(event, '') ?? event,
        mergedInto: null as string | null,
      }
    : null;
}
export async function findEvent(id: string) {
  return (await resolveEvent(id))?.event ?? null;
}
