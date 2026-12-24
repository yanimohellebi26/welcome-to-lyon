import { upcoming, type EventRecord } from '../lib/events/domain.ts';

// Shotgun has not authorised reuse of its listings (docs/SOURCE-REGISTER.md).
const excludedSources = new Set(['shotgun']);
const excludedHosts = /(^|\.)shotgun\.live$/;

/** Facts and the organiser's link only: publisher artwork is never republished. */
export function snapshotEvents(
  rows: Iterable<{ id: string; payload: string }>,
  now: Date,
): EventRecord[] {
  const events: EventRecord[] = [];
  for (const row of rows) {
    const event = { ...(JSON.parse(row.payload) as EventRecord), id: row.id };
    if (excludedSources.has(event.sourceId)) continue;
    if (excludedHosts.test(new URL(event.sourceUrl).hostname)) continue;
    if (!upcoming(event, now)) continue;
    delete event.image;
    events.push(event);
  }
  return events;
}
