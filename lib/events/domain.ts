import { lyonCommunes } from './lyon-communes.ts';
import type { EventImage } from './images.ts';
export type EventRecord = {
  id: string;
  title: string;
  start: string;
  end: string | null;
  precision: 'date' | 'datetime';
  venue: string;
  city: string;
  departureLocation?: string;
  sourceId: string;
  sourceUrl: string;
  categories: string[];
  priceCents: number | null;
  currency: string | null;
  /** Price as the organiser writes it, when it is not a single amount. */
  priceText?: string;
  freeForStudents?: boolean;
  address?: string;
  /** Every coming session, in order, when there are several. */
  sessions?: { start: string; end: string | null }[];
  status: 'scheduled' | 'cancelled' | 'postponed';
  fetchedAt: string;
  previousStarts?: string[];
  image?: EventImage | null;
  editorialText?: { fr?: string; en?: string };
  editorialEvidence?: { url: string; note: string; checkedAt: string };
};
export const normalizeText = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export function validDate(s: unknown): s is string {
  if (
    typeof s !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(
      s,
    )
  )
    return false;
  const d = new Date(s);
  return (
    Number.isFinite(d.valueOf()) &&
    new Date(s.slice(0, 10)).toISOString().slice(0, 10) === s.slice(0, 10)
  );
}
const localityKey = (s: string) =>
  normalizeText(s)
    .trim()
    .replace(/[’ʼ]/g, "'");
const metroCities = new Set(
  [...lyonCommunes, 'Oullins', 'Pierre-Bénite', 'Grigny'].map(localityKey),
);
export function isLocal(city: string) {
  const key = localityKey(city);
  return (
    metroCities.has(key) ||
    /^lyon\s+[1-9](?:e|er)?(?:\s+arrondissement)?$/.test(key)
  );
}

export function safeUrl(s: unknown, base?: string) {
  if (typeof s !== 'string' || !s.trim()) return null;
  try {
    const u = new URL(String(s), base);
    return u.protocol === 'https:' && !u.username && !u.password
      ? u.href
      : null;
  } catch {
    return null;
  }
}
export function matches(
  e: EventRecord,
  q: string,
  category: string,
  free: boolean,
) {
  return (
    (!q ||
      normalizeText(
        [e.title, e.venue, e.address, e.city, ...e.categories].join(' '),
      ).includes(normalizeText(q))) &&
    (!category || e.categories.includes(category)) &&
    (!free || e.priceCents === 0 || !!e.freeForStudents) &&
    e.status !== 'cancelled'
  );
}
export function upcoming(
  e: Pick<EventRecord, 'start' | 'end' | 'precision'>,
  now = new Date(),
) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return e.precision === 'date'
    ? (e.end || e.start) >= today
    : e.end
      ? Date.parse(e.end) >= now.valueOf()
      : e.start.slice(0, 10) >= today;
}

export function isSourceDue(
  hours: number,
  last: string,
  now: Date,
  force = false,
) {
  if (force) {
    const elapsed = now.valueOf() - Date.parse(last);
    return elapsed >= 60000 || elapsed < -60000;
  }
  const day = (date: Date) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  const days =
    (Date.parse(day(now)) - Date.parse(day(new Date(last)))) / 86400000;
  return days >= Math.ceil(hours / 24);
}
