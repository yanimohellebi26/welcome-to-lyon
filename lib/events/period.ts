import { upcoming, type EventRecord } from './domain.ts';
import { parisInstant } from './erasmus-place.ts';
export const periods = ['', 'tonight', 'week', 'weekend'] as const;
export type Period = (typeof periods)[number];
/** A named period, or one day written YYYY-MM-DD. */
export const validPeriod = (value: string) =>
  periods.includes(value as Period) || validDay(value);
const validDay = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);
const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export function parisDay(value: string | Date) {
  return dayFormat.format(new Date(value));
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
export function addDays(day: string, n: number) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}
/** Fresh for 15 minutes, then served while it is rebuilt, never past midnight in Lyon. */
export function sharedCache(now = new Date()) {
  const midnight = Date.parse(
    parisInstant(addDays(parisDay(now), 1), '00:00')!,
  );
  const left = Math.max(0, Math.floor((midnight - now.valueOf()) / 1000));
  const fresh = Math.min(900, left);
  return `s-maxage=${fresh}, stale-while-revalidate=${left - fresh}`;
}
export function matchesPeriod(
  event: EventRecord,
  period: string,
  now = new Date(),
) {
  if (!period) return true;
  const today = parisDay(now);
  if (validDay(period))
    return (
      parisDay(event.start) <= period &&
      parisDay(event.end ?? event.start) >= period
    );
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

/** The first coming session that fits the period, as the event to show. */
export function nextSession(
  event: EventRecord,
  period: string,
  now = new Date(),
): EventRecord | null {
  const sessions = event.sessions ?? [{ start: event.start, end: event.end }];
  for (const { start, end } of sessions) {
    const one: EventRecord = {
      ...event,
      start,
      end,
      precision: start.length === 10 ? 'date' : 'datetime',
    };
    if (upcoming(one, now) && matchesPeriod(one, period, now)) return one;
  }
  return null;
}
