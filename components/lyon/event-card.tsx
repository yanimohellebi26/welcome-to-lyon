import { EventImage } from './event-image';
import Link from 'next/link';
import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import type { EventRecord } from '@/lib/events/domain';
import { categoryLabel, eventTime } from '@/lib/design/labels';
import { underWay } from '@/lib/events/period';
import { sources } from '@/lib/events/sources';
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
  const category = e.categories.includes('trips')
    ? 'trips'
    : e.categories.includes('nightlife')
      ? 'nightlife'
      : e.categories.includes('social')
        ? 'social'
        : (e.categories[0] ?? 'activities');
  const started = underWay(e);
  // The start of a run under way has passed: its last day is the useful one.
  const date = new Date(started ? e.end! : e.start);
  return (
    <Link
      className={`event-card tone-${category}`}
      href={`/${locale}/events/${e.id}${query ? `?${query}` : ''}`}
    >
      <div className="event-card-visual">
        <EventImage image={e.image} title={e.title} locale={locale} />
        <div className="event-date">
          <span>
            {started
              ? fr
                ? 'jusqu’au'
                : 'until'
              : new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
                  weekday: 'short',
                  timeZone: 'Europe/Paris',
                }).format(date)}
          </span>
          <strong>
            {new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
              day: '2-digit',
              timeZone: 'Europe/Paris',
            }).format(date)}
          </strong>
          <span>
            {new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
              month: 'short',
              timeZone: 'Europe/Paris',
            }).format(date)}
          </span>
        </div>
      </div>
      <div className="event-card-body">
        <div className="event-card-top">
          <span className="category-label">
            {categoryLabel(category, locale)}
          </span>
          <ArrowUpRight className="card-arrow" size={20} />
        </div>
        <Heading>{e.title}</Heading>
        <p className="event-venue">
          <MapPin size={15} />
          {e.categories.includes('trips')
            ? `${fr ? 'Destination' : 'Destination'} : ${e.venue}`
            : `${e.venue} · ${e.city}`}
          {e.departureLocation &&
            ` · ${fr ? 'Départ' : 'From'} : ${e.departureLocation}`}
        </p>
        <div className="event-meta">
          <span>
            <Clock3 size={15} />
            {eventTime(e.start, e.precision, locale)}
          </span>
          <span>
            {e.priceCents === null
              ? fr
                ? 'Tarif non annoncé'
                : 'Price not announced'
              : e.priceCents === 0
                ? fr
                  ? 'Gratuit'
                  : 'Free'
                : `${e.priceCents / 100} €`}
          </span>
        </div>
        <p className="event-source">
          {sources.find((s) => s.id === e.sourceId)?.name ?? e.sourceId}
        </p>
      </div>
    </Link>
  );
}
