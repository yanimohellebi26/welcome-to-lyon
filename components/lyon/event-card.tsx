import Link from 'next/link';
import type { EventRecord } from '@/lib/events/domain';
import { categoryLabel } from '@/lib/design/labels';
import { formatDate, shortDate } from '@/lib/design/dates';
import { parisDay } from '@/lib/events/period';

export function priceLabel(e: EventRecord, locale: string) {
  const fr = locale === 'fr';
  if (e.priceCents === 0) return fr ? 'Gratuit' : 'Free';
  if (e.freeForStudents)
    return fr ? 'Gratuit pour les étudiants' : 'Free for students';
  if (e.priceText) return e.priceText;
  if (e.priceCents === null) return '';
  return new Intl.NumberFormat(fr ? 'fr-FR' : 'en-GB', {
    style: 'currency',
    currency: e.currency ?? 'EUR',
    minimumFractionDigits: e.priceCents % 100 ? 2 : 0,
  }).format(e.priceCents / 100);
}
/** The one category worth showing first. */
export const mainCategory = (e: EventRecord) =>
  ['trips', 'student', 'social', 'nightlife'].find((c) =>
    e.categories.includes(c),
  ) ??
  e.categories[0] ??
  'activities';
/** Runs over several days, such as an exhibition or a market. */
export const isRun = (e: EventRecord) =>
  !!e.end && Date.parse(e.end) - Date.parse(e.start) > 86400000;

/** One line of the agenda: time, title and place, price. */
export function EventCard({
  event: e,
  locale,
  query = '',
  headingLevel = 3,
}: {
  event: EventRecord;
  locale: string;
  query?: string;
  headingLevel?: 3 | 4;
}) {
  const fr = locale === 'fr';
  const Heading = headingLevel === 4 ? 'h4' : 'h3';
  const price = priceLabel(e, locale);
  const free = e.priceCents === 0 || e.freeForStudents;
  const more = (e.sessions ?? []).filter((s) => s.start > e.start).length;
  return (
    <Link
      className="event-card"
      href={`/${locale}/events/${e.id}${query ? `?${query}` : ''}`}
    >
      <span className="event-time">
        {isRun(e) ? (
          `${fr ? 'jusqu’au' : 'until'} ${shortDate(parisDay(e.end!), locale)}`
        ) : e.precision === 'datetime' ? (
          formatDate(e.start, locale, {
            hour: '2-digit',
            minute: '2-digit',
          })
        ) : (
          <small>{fr ? 'heure à vérifier' : 'check the time'}</small>
        )}
      </span>
      <span className="event-what">
        <Heading>{e.title}</Heading>
        <span className="event-where">
          {[e.venue, e.city !== 'Lyon' && e.city !== e.venue && e.city]
            .filter(Boolean)
            .join(', ')}
          {more > 0 && (
            <span className="event-more">
              {fr
                ? `${more} autre${more > 1 ? 's' : ''} date${more > 1 ? 's' : ''}`
                : `${more} more date${more > 1 ? 's' : ''}`}
            </span>
          )}
        </span>
      </span>
      <span className="event-side">
        <span>{categoryLabel(mainCategory(e), locale)}</span>
        {price && <strong data-free={free || undefined}>{price}</strong>}
      </span>
    </Link>
  );
}
