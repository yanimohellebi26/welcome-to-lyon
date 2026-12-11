import type { EventRecord } from './domain.ts';

export type StoredOccurrence = {
  id: string;
  source_payload: string | null;
  payload: string;
};
// Source snapshots, rather than edited dates, define collector identity.
export const sourceOccurrencesQuery =
  'SELECT id,source_payload,payload FROM events WHERE source_id=?';

export function reconcileOccurrences(
  incoming: EventRecord[],
  stored: StoredOccurrence[],
) {
  const known = stored.map((row) => ({
    ...(JSON.parse(row.source_payload ?? row.payload) as EventRecord),
    id: row.id,
  }));
  const events: EventRecord[] = [];
  const issues: { id: string; reason: string }[] = [];
  let reused = 0;
  const claimed = new Set<string>();
  for (const event of incoming) {
    const samePage = known.filter(
      (old) =>
        old.sourceId === event.sourceId && old.sourceUrl === event.sourceUrl,
    );
    const direct = samePage.filter((old) => old.id === event.id);
    const exact = samePage.filter(
      (old) =>
        old.start === event.start &&
        old.venue === event.venue &&
        (event.sourceId !== 'esn' || !direct.length || old.id === event.id),
    );
    // A rerun must keep the identity selected by a previous rescheduling.
    const previous = samePage.filter(
      (old) =>
        event.previousStarts?.includes(old.start) && old.venue === event.venue,
    );
    const candidates = [
      ...new Map(
        [...direct, ...exact, ...previous].map((old) => [old.id, old]),
      ).values(),
    ];
    const old = candidates.length === 1 ? candidates[0] : undefined;
    const overlaps =
      old &&
      incoming.some(
        (other) =>
          other !== event &&
          other.sourceId === event.sourceId &&
          other.sourceUrl === event.sourceUrl &&
          (other.start === old.start ||
            other.previousStarts?.includes(old.start)) &&
          other.venue === old.venue,
      );
    if (candidates.length > 1 || overlaps || (old && claimed.has(old.id))) {
      issues.push({ id: event.id, reason: 'ambiguous-occurrence' });
      // Preserve existing records and withhold this uncertain update.
      continue;
    }
    if (old && Date.parse(event.fetchedAt) < Date.parse(old.fetchedAt)) {
      issues.push({ id: event.id, reason: 'older-source-observation' });
      continue;
    }
    if (old && old.id !== event.id) reused++;
    const resolved = old ? { ...event, id: old.id } : event;
    claimed.add(resolved.id);
    events.push(resolved);
  }
  return { events, reused, issues };
}
