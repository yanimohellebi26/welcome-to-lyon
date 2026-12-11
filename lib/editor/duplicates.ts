import { normalizeText, upcoming, type EventRecord } from '../events/domain.ts';

export type DuplicateRecord = Pick<
  EventRecord,
  | 'id'
  | 'title'
  | 'start'
  | 'end'
  | 'precision'
  | 'venue'
  | 'city'
  | 'sourceId'
  | 'sourceUrl'
  | 'priceCents'
  | 'currency'
  | 'status'
  | 'fetchedAt'
>;
export type DuplicateGroup = {
  key: string;
  day: string;
  events: DuplicateRecord[];
  timing: 'same-instant' | 'different-times' | 'time-unconfirmed';
};
const keyText = (value: string) =>
  normalizeText(value)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const parisDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function duplicateGroups(
  events: DuplicateRecord[],
  now = new Date(),
): DuplicateGroup[] {
  const grouped = new Map<string, DuplicateGroup>();
  for (const event of events) {
    // Cancelled records can still be a conflicting account of the same event.
    if (!upcoming(event, now)) continue;
    const title = keyText(event.title),
      venue = keyText(event.venue),
      city = keyText(event.city);
    if (!title || !venue || !city) continue;
    const day =
      event.precision === 'date'
        ? event.start
        : parisDay.format(new Date(event.start));
    const key = JSON.stringify([day, title, venue, city]);
    const group: DuplicateGroup = grouped.get(key) ?? {
      key,
      day,
      events: [],
      timing: 'time-unconfirmed',
    };
    if (!group.events.some((known) => known.id === event.id))
      group.events.push(event);
    grouped.set(key, group);
  }
  return [...grouped.values()]
    .filter(
      (group) => new Set(group.events.map((event) => event.sourceId)).size > 1,
    )
    .map((group) => {
      group.events.sort(
        (a, b) =>
          a.sourceId.localeCompare(b.sourceId) || a.id.localeCompare(b.id),
      );
      group.timing = group.events.some((event) => event.precision === 'date')
        ? 'time-unconfirmed'
        : new Set(group.events.map((event) => Date.parse(event.start))).size ===
            1
          ? 'same-instant'
          : 'different-times';
      return group;
    })
    .sort((a, b) => a.day.localeCompare(b.day) || a.key.localeCompare(b.key));
}

// Read only fields needed for comparison; image and long editorial text stay out
// of the bounded scan. Fetch one extra row so the UI can disclose truncation.
export const duplicateScanQuery = `SELECT id,title,start,end,precision,venue,city,
source_id AS sourceId,source_url AS sourceUrl,
json_extract(payload,'$.priceCents') AS priceCents,
json_extract(payload,'$.currency') AS currency,
json_extract(payload,'$.status') AS status,
json_extract(payload,'$.fetchedAt') AS fetchedAt
FROM events WHERE publication='published' AND COALESCE(end,start)>=?
ORDER BY start,id LIMIT 5001`;
export const duplicateScanLimit = 5000;
