import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { X } from 'lucide-react';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { AgendaFilters } from '@/components/lyon/agenda-filters';
import { DayStrip } from '@/components/lyon/day-strip';
import { EventCard, isRun } from '@/components/lyon/event-card';
import { PageIntro } from '@/components/lyon/page-intro';
import { formatDate, longDay } from '@/lib/design/dates';
import { categoryLabel, categoryLabels } from '@/lib/design/labels';
import { pageMetadata } from '@/lib/design/metadata';
import type { EventRecord } from '@/lib/events/domain';
import { parisDay, validPeriod } from '@/lib/events/period';
import { listEvents } from '@/lib/events/repository';
import { sources } from '@/lib/events/sources';

export type AgendaProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  mode?: 'events' | 'nightlife';
};
const perPage = 30;
const periodNames: Record<string, [string, string]> = {
  '': ['Any date', 'Toutes les dates'],
  tonight: ['Tonight', 'Ce soir'],
  week: ['This week', 'Cette semaine'],
  weekend: ['This weekend', 'Ce week-end'],
};
const text = (fr: boolean) =>
  fr
    ? {
        title: 'Que faire à Lyon',
        lead: 'Concerts, sport, expositions et soirées, relevés chez les organisateurs. Chaque ligne renvoie à la page officielle.',
      }
    : {
        title: 'What’s on in Lyon',
        lead: 'Concerts, sport, exhibitions and nights out, taken from the organisers. Every line links to the official page.',
      };
export async function generateMetadata({
  params,
}: AgendaProps): Promise<Metadata> {
  const { locale } = await params;
  const { title, lead } = text(locale === 'fr');
  return pageMetadata(locale, '/events', title, lead);
}

export default async function Agenda({
  params,
  searchParams,
  mode = 'events',
}: AgendaProps) {
  const { locale } = await params;
  if (!['fr', 'en'].includes(locale)) notFound();
  const fr = locale === 'fr',
    l = fr ? 1 : 0;
  const p = Object.fromEntries(
    Object.entries(await searchParams).filter(
      (x): x is [string, string] => typeof x[1] === 'string',
    ),
  );
  const q = (p.q ?? '').slice(0, 100).trim();
  const category = p.category ?? (mode === 'nightlife' ? 'nightlife' : '');
  const source = p.source ?? '',
    period = p.period ?? '';
  if (
    (category && !categoryLabels[category]) ||
    (source && !sources.some((s) => s.id === source)) ||
    !validPeriod(period) ||
    !['', '0', '1'].includes(p.free ?? '')
  )
    notFound();
  const free = p.free === '1';
  let events: EventRecord[] = [],
    failed = false;
  try {
    events = await listEvents(q, category, free, source, period);
  } catch {
    failed = true;
  }
  // Dated events first; exhibitions and other long runs follow, on their own.
  events = [...events.filter((e) => !isRun(e)), ...events.filter(isRun)];
  const pages = Math.max(1, Math.ceil(events.length / perPage));
  const page = Math.min(Math.max(1, Math.floor(Number(p.page) || 1)), pages);
  const active: Record<string, string> = {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(source ? { source } : {}),
    ...(period ? { period } : {}),
    ...(free ? { free: '1' } : {}),
  };
  const query = new URLSearchParams({
    ...active,
    ...(page > 1 ? { page: String(page) } : {}),
  }).toString();
  const base = `/${locale}/events`;
  const href = (changes: Record<string, string>) => {
    const next = Object.entries({ ...active, ...changes }).filter((x) => x[1]);
    return next.length ? `${base}?${new URLSearchParams(next)}` : base;
  };
  const days = new Map<string, EventRecord[]>();
  for (const e of events.slice((page - 1) * perPage, page * perPage)) {
    const day = isRun(e) ? 'run' : parisDay(e.start);
    days.set(day, [...(days.get(day) ?? []), e]);
  }
  const isDay = /^\d{4}-/.test(period);
  const label: Record<string, string> = {
    q: `« ${q} »`,
    category: categoryLabel(category, locale),
    source: sources.find((s) => s.id === source)?.name ?? '',
    period: isDay
      ? formatDate(period, locale, { day: 'numeric', month: 'long' })
      : (periodNames[period]?.[l] ?? ''),
    free: fr ? 'Gratuit' : 'Free',
  };
  const { title, lead } = text(fr);
  const { q: _q, source: _source, free: _free, ...keep } = active;
  return (
    <div className="lyon-site">
      <SiteHeader
        locale={locale}
        active="events"
        path={mode === 'nightlife' ? '/nightlife' : '/events'}
        query={query}
      />
      <main id="main">
        <PageIntro title={title} description={lead} />
        <section className="agenda-tools">
          <AgendaFilters
            key={query}
            locale={locale}
            q={q}
            source={source}
            free={free}
            keep={keep}
            sources={sources
              .filter((s) => s.enabled)
              .map(({ id, name }) => ({ id, name }))}
            action={base}
          />
          <nav className="chips" aria-label={fr ? 'Période' : 'Period'}>
            {Object.entries(periodNames).map(([id, names]) => (
              <Link
                key={id}
                href={href({ period: id })}
                scroll={false}
                aria-current={period === id ? 'true' : undefined}
              >
                {names[l]}
              </Link>
            ))}
          </nav>
          <DayStrip
            locale={locale}
            today={parisDay(new Date())}
            days={14}
            selected={period}
            href={(day) => href({ period: day })}
          />
          <nav className="chips" aria-label={fr ? 'Thème' : 'Theme'}>
            {[
              '',
              'student',
              'social',
              'music',
              'nightlife',
              'culture',
              'sport',
              'activities',
              ...(sources.some((s) => s.id === 'erasmus-place' && s.enabled)
                ? ['trips']
                : []),
            ].map((id) => (
              <Link
                key={id}
                href={href({ category: id })}
                scroll={false}
                aria-current={category === id ? 'true' : undefined}
              >
                {id ? categoryLabel(id, locale) : fr ? 'Tout' : 'Everything'}
              </Link>
            ))}
          </nav>
        </section>
        <section
          id="results"
          aria-label={fr ? 'Résultats' : 'Results'}
          tabIndex={-1}
        >
          {!failed && (
            <div className="results-line">
              <p>
                <strong>{events.length}</strong>{' '}
                {fr
                  ? `sortie${events.length > 1 ? 's' : ''}`
                  : `event${events.length === 1 ? '' : 's'}`}
              </p>
              {Object.keys(active).map((key) => (
                <Link
                  key={key}
                  className="active-filter"
                  href={href({ [key]: '' })}
                  scroll={false}
                  aria-label={`${fr ? 'Retirer' : 'Remove'} ${label[key]}`}
                >
                  {label[key]}
                  <X size={15} aria-hidden="true" />
                </Link>
              ))}
              {Object.keys(active).length > 0 && (
                <Link className="clear-filters text-link" href={base}>
                  {fr ? 'Tout effacer' : 'Clear all'}
                </Link>
              )}
            </div>
          )}
          {failed ? (
            <div className="empty-agenda" role="alert">
              <h2>
                {fr
                  ? 'Les sorties ne se chargent pas'
                  : 'Events are not loading'}
              </h2>
              <p>
                {fr ? 'Réessayez dans un instant.' : 'Try again in a moment.'}
              </p>
              <Link className="button" href={base}>
                {fr ? 'Réessayer' : 'Try again'}
              </Link>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-agenda">
              <h2>{fr ? 'Aucune sortie ne correspond' : 'No events match'}</h2>
              <p>
                {free
                  ? fr
                    ? 'Beaucoup d’organisateurs n’indiquent pas le prix : retirez « Gratuit » pour les voir.'
                    : 'Many organisers do not give a price: remove “Free” to see them.'
                  : fr
                    ? 'Essayez un autre jour ou retirez un filtre.'
                    : 'Try another day or remove a filter.'}
              </p>
              {period && (
                <Link className="button" href={href({ period: '' })}>
                  {fr ? 'Chercher à toutes les dates' : 'Search all dates'}
                </Link>
              )}
            </div>
          ) : (
            [...days].map(([day, list]) => (
              <section className="event-day" key={day}>
                <h2>
                  {day === 'run'
                    ? fr
                      ? 'Sur plusieurs jours'
                      : 'Over several days'
                    : longDay(day, locale)}
                </h2>
                <div>
                  {list.map((e) => (
                    <EventCard
                      key={e.id}
                      event={e}
                      locale={locale}
                      query={query}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
          {pages > 1 && (
            <nav
              className="pager"
              aria-label={fr ? 'Pages de résultats' : 'Results pages'}
            >
              {page > 1 && (
                <Link
                  className="button secondary"
                  href={href({ page: page > 2 ? String(page - 1) : '' })}
                >
                  {fr ? 'Précédent' : 'Previous'}
                </Link>
              )}
              <span>
                {fr ? 'Page' : 'Page'} {page} / {pages}
              </span>
              {page < pages && (
                <Link
                  className="button secondary"
                  href={href({ page: String(page + 1) })}
                >
                  {fr ? 'Suivant' : 'Next'}
                </Link>
              )}
            </nav>
          )}
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
