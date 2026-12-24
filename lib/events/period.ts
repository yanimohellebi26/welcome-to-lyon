import type { EventRecord } from './domain.ts';
import { parisInstant } from './erasmus-place.ts';
export const periods = ['', 'tonight', 'week', 'weekend'] as const;
export type Period = (typeof periods)[number];
export function parisDay(value: string | Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value));
}
/** A run of several days that began before today, such as an exhibition. */
export function underWay(
  event: Pick<EventRecord, 'start' | 'end'>,
  now = new Date(),
) {
  return (
    !!event.end &&
    parisDay(event.start) < parisDay(now) &&
    Date.parse(event.end) - Date.parse(event.start) > 86400000
  );
}
/** Events still to start keep their date order; runs already under way follow. */
export function startingFirst(events: EventRecord[], now = new Date()) {
  return [
    ...events.filter((e) => !underWay(e, now)),
    ...events.filter((e) => underWay(e, now)),
  ];
}
function addDays(day: string, n: number) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}
export function matchesPeriod(
  event: EventRecord,
  period: string,
  now = new Date(),
) {
  if (!period) return true;
  const today = parisDay(now);
  if (period === 'tonight') {
    if (event.precision === 'date') return false;
    const hour = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Paris',
        hour: '2-digit',
        hourCycle: 'h23',
      }).format(now),
    );
    const evening = hour < 6 ? addDays(today, -1) : today;
    const start = Date.parse(parisInstant(evening, '18:00')!);
    const end = Date.parse(parisInstant(addDays(evening, 1), '06:00')!);
    const eventStart = Date.parse(event.start);
    // Without an announced end, only known starts in the window can match.
    return (
      eventStart < end &&
      (event.end
        ? Date.parse(event.end) > Math.max(start, now.valueOf())
        : eventStart >= Math.max(start, now.valueOf()))
    );
  }
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const monday = addDays(today, -weekday);
  const from = period === 'weekend' ? addDays(monday, 5) : monday;
  const until = addDays(monday, 6);
  return (
    parisDay(event.start) <= until && parisDay(event.end ?? event.start) >= from
  );
}
