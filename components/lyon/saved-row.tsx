import type { EventRecord } from '@/lib/events/domain';
import { upcoming } from '@/lib/events/domain';
import { longDay } from '@/lib/design/dates';
import { parisDay } from '@/lib/events/period';
import { EventCard, isRun } from './event-card';
/** A saved event with its day, or what became of it. */
export function SavedRow({
  event,
  locale,
}: {
  event: EventRecord | null | undefined;
  locale: string;
}) {
  const fr = locale === 'fr';
  if (!event)
    return (
      <p className="small-note">
        {event === null
          ? fr
            ? 'Cette sortie n’est plus au programme.'
            : 'This event is no longer listed.'
          : fr
            ? 'Chargement…'
            : 'Loading…'}
      </p>
    );
  const over = event.status === 'cancelled' || !upcoming(event);
  return (
    <>
      <p className="saved-day">
        {over
          ? event.status === 'cancelled'
            ? fr
              ? 'Annulé'
              : 'Cancelled'
            : fr
              ? 'Passé'
              : 'Past'
          : isRun(event)
            ? fr
              ? 'Sur plusieurs jours'
              : 'Over several days'
            : longDay(parisDay(event.start), locale)}
      </p>
      <EventCard event={event} locale={locale} />
    </>
  );
}
