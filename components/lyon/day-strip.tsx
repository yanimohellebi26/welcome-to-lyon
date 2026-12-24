import Link from 'next/link';
import { addDays } from '@/lib/events/period';
import { formatDate, longDay } from '@/lib/design/dates';
/** The coming days, each a link to its events. */
export function DayStrip({
  locale,
  today,
  days,
  selected,
  href,
}: {
  locale: string;
  today: string;
  days: number;
  selected: string;
  href: (day: string) => string;
}) {
  return (
    <nav
      className="day-strip"
      aria-label={locale === 'fr' ? 'Choisir un jour' : 'Choose a day'}
    >
      {Array.from({ length: days }, (_, i) => addDays(today, i)).map((day) => (
        <Link
          key={day}
          href={href(day)}
          scroll={false}
          aria-current={selected === day ? 'date' : undefined}
          aria-label={longDay(day, locale)}
        >
          <span>
            {day === today
              ? locale === 'fr'
                ? 'auj.'
                : 'today'
              : formatDate(day, locale, { weekday: 'short' })}
          </span>
          <strong>{Number(day.slice(8))}</strong>
        </Link>
      ))}
    </nav>
  );
}
