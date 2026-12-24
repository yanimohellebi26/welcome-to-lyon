import Link from 'next/link';
import { EditorialImage } from '@/components/lyon/editorial-image';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Moon,
  Sun,
  Users,
  X,
  Sparkles,
  Compass,
} from 'lucide-react';
import { sources } from '@/lib/events/sources';
import { listEvents } from '@/lib/events/repository';
import { parisDay, periods, underWay, type Period } from '@/lib/events/period';
import { categoryLabel, categoryLabels } from '@/lib/design/labels';
import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
import { EventCard } from '@/components/lyon/event-card';
import { AgendaFilters } from '@/components/lyon/agenda-filters';
import { ArrivalChecklist } from '@/components/lyon/arrival-checklist';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
export type AgendaProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  mode?: 'home' | 'events' | 'nightlife';
};
export default async function Agenda({
  params,
  searchParams,
  mode = 'events',
}: AgendaProps) {
  const { locale } = await params;
  if (!['fr', 'en'].includes(locale)) notFound();
  const fr = locale === 'fr',
    t = (en: string, frText: string) => (fr ? frText : en);
  const raw = await searchParams;
  const p = Object.fromEntries(
    Object.entries(raw).filter(
      (x): x is [string, string] => typeof x[1] === 'string',
    ),
  );
  const q = (p.q ?? '').slice(0, 100);
  const category = p.category ?? (mode === 'nightlife' ? 'nightlife' : '');
  const source = p.source ?? '',
    period = p.period ?? '';
  if (
    (category && !categoryLabels[category]) ||
    (source && !sources.some((s) => s.id === source)) ||
    !periods.includes(period as Period) ||
    !['', '0', '1'].includes(p.free ?? '')
  )
    notFound();
  let events: Awaited<ReturnType<typeof listEvents>> = [],
    failed = false;
  try {
    events = await listEvents(q, category, p.free === '1', source, period);
  } catch {
    failed = true;
  }
  const page = Math.min(
    Math.max(1, Math.floor(Number(p.page) || 1)),
    Math.max(1, Math.ceil(events.length / 12)),
  );
  const night = category === 'nightlife';
  const home = mode === 'home';
  const active = {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(source ? { source } : {}),
    ...(period ? { period } : {}),
    ...(p.free === '1' ? { free: '1' } : {}),
  };
  const query = new URLSearchParams({
    ...active,
    ...(page > 1 ? { page: String(page) } : {}),
  }).toString();
  const href = (changes: Record<string, string>) =>
    `/${locale}/events?${new URLSearchParams({ ...active, ...changes })}#results`;
  const visible = home
    ? events.slice(0, 6)
    : events.slice((page - 1) * 12, page * 12);
  const groups = new Map<string, typeof visible>();
  for (const event of visible) {
    const day = underWay(event) ? 'under-way' : parisDay(event.start);
    groups.set(day, [...(groups.get(day) ?? []), event]);
  }
  const periodLabel =
    period === 'tonight'
      ? t('Tonight', 'Ce soir')
      : period === 'weekend'
        ? t('This weekend', 'Ce week-end')
        : period === 'week'
          ? t('This week', 'Cette semaine')
          : '';
  const periodName =
    category === 'trips'
      ? t('Trips & excursions', 'Voyages et excursions')
      : period === 'tonight'
        ? t('Tonight', 'Ce soir')
        : period === 'weekend'
          ? t('This weekend', 'Ce week-end')
          : period === 'week'
            ? t('This week', 'Cette semaine')
            : t('Coming up in Lyon', 'À l’affiche à Lyon');
  return (
    <div className={`lyon-site ${night ? 'night-mode' : ''}`} lang={locale}>
      <SiteHeader
        locale={locale}
        active={home ? 'home' : night ? 'nightlife' : 'events'}
        path={home ? '' : mode === 'nightlife' ? '/nightlife' : '/events'}
        query={query}
      />
      <main id="main">
        <section
          className={`agenda-intro ${home ? 'home-intro' : 'compact-agenda-intro'}`}
        >
          <div className="intro-heading">
            <p className="eyebrow">
              <span className="tiny-rule" />
              LYON, FRANCE ·{' '}
              {t('YOUR SEMESTER, YOUR CITY', 'VOTRE SEMESTRE, VOTRE VILLE')}
            </p>
            <h1>
              {!home ? (
                <>
                  {night
                    ? t('Your next night out', 'Votre prochaine soirée')
                    : t(
                        'Find your next plan',
                        'Trouvez votre prochaine sortie',
                      )}
                </>
              ) : night ? (
                <>
                  {t('A little later.', 'Un peu plus tard.')}
                  <br />
                  <em>{t('A little louder.', 'Un peu plus fort.')}</em>
                </>
              ) : (
                <>
                  {t('A new city.', 'Une nouvelle ville.')}
                  <br />
                  <em>{t('Make it yours.', 'À vous de la vivre.')}</em>
                </>
              )}
            </h1>
            <p className="intro-copy">
              {night
                ? t(
                    'Concerts, parties and nights worth staying out for.',
                    'Concerts, soirées et nuits à prolonger.',
                  )
                : t(
                    'A concert, a new friend, an unexpected afternoon. What’s your next plan?',
                    'Un concert, une rencontre, un après-midi improvisé. On fait quoi à Lyon ?',
                  )}
            </p>
          </div>
          {home && (
            <figure className="welcome-photo">
              <EditorialImage
                kind="panorama"
                priority
                alt={t('Lyon seen from Fourvière', 'Lyon vue depuis Fourvière')}
              />
              <div className="photo-caption">
                <span>
                  {night
                    ? t('LYON, AFTER DARK', 'LYON, APRÈS LES COURS')
                    : t('A CITY TO CALL YOURS', 'UNE VILLE À S’APPROPRIER')}
                </span>
                <ArrowUpRight size={20} />
              </div>
              <figcaption>
                <a href="https://commons.wikimedia.org/wiki/File:Panorama_of_Lyon.jpg">
                  Gregd1957
                </a>{' '}
                ·{' '}
                <a href="https://creativecommons.org/licenses/by-sa/3.0/">
                  CC BY-SA 3.0
                </a>
              </figcaption>
            </figure>
          )}
        </section>
        <nav
          className="quick-links"
          aria-label={t('Find a plan', 'Trouver une sortie')}
        >
          <Link
            href={href({ period: 'tonight' })}
            aria-current={period === 'tonight' ? 'page' : undefined}
          >
            <Moon size={17} />
            {t('Tonight', 'Ce soir')}
          </Link>
          <Link
            href={href({ period: 'weekend' })}
            aria-current={period === 'weekend' ? 'page' : undefined}
          >
            <Sun size={18} />
            {t('This weekend', 'Ce week-end')}
          </Link>
          <Link
            href={href({ free: p.free === '1' ? '' : '1' })}
            aria-current={p.free === '1' ? 'page' : undefined}
          >
            <Sparkles size={17} />
            {t('Free', 'Gratuit')}
          </Link>
          <Link
            href={href({ category: category === 'social' ? '' : 'social' })}
            aria-current={category === 'social' ? 'page' : undefined}
          >
            <Users size={18} />
            {t('Meet people', 'Rencontres')}
          </Link>
          <Link
            href={href({ category: category === 'trips' ? '' : 'trips' })}
            aria-current={category === 'trips' ? 'page' : undefined}
          >
            <Compass size={18} />
            {t('Trips', 'Voyages')}
          </Link>
          <Link
            href={href({ category: category === 'student' ? '' : 'student' })}
            aria-current={category === 'student' ? 'page' : undefined}
          >
            <Users size={18} />
            {t('Students', 'Étudiants')}
          </Link>
          <Link
            href={`/${locale}/student-life#arrival`}
            className="arrival-shortcut"
          >
            {t('Just arrived?', 'Vous venez d’arriver ?')}
            <ArrowUpRight size={17} />
          </Link>
        </nav>
        <AgendaFilters
          key={query}
          locale={locale}
          q={q}
          category={category}
          source={source}
          free={p.free === '1'}
          period={period}
          sources={sources
            .filter((s) => s.enabled)
            .map(({ id, name }) => ({ id, name }))}
          action={`/${locale}/events`}
        />
        <div className="active-filters">
          {Object.entries(active).map(([key, value]) => (
            <Link
              key={key}
              href={href({ [key]: '' })}
              aria-label={`${t('Remove filter', 'Retirer le filtre')} ${key === 'category' ? categoryLabel(value, locale) : value}`}
            >
              {key === 'q'
                ? `“${value}”`
                : key === 'category'
                  ? categoryLabel(value, locale)
                  : key === 'source'
                    ? sources.find((s) => s.id === value)?.name
                    : key === 'free'
                      ? t('Confirmed free', 'Gratuité confirmée')
                      : periodLabel}
              <X size={14} />
            </Link>
          ))}
          {Object.keys(active).length > 0 && (
            <Link className="clear-filters" href={`/${locale}/events`}>
              {t('Clear all', 'Tout effacer')}
            </Link>
          )}
        </div>
        <section
          className="agenda-results"
          id="results"
          tabIndex={-1}
          key={`results-${query}`}
          aria-label={t('Event results', 'Résultats des événements')}
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                01 / {t('GO OUT. GET TOGETHER.', 'SORTIR. SE RETROUVER.')}
              </p>
              <h2>{periodName}</h2>
            </div>
            <span className="small-note">
              {period === 'week'
                ? t(
                    'Monday–Sunday · Paris time',
                    'Lundi–dimanche · Heure de Paris',
                  )
                : period === 'weekend'
                  ? t(
                      'Saturday–Sunday · Paris time',
                      'Samedi–dimanche · Heure de Paris',
                    )
                  : period === 'tonight'
                    ? t(
                        '18:00–06:00 · announced times only',
                        '18 h–6 h · horaires annoncés uniquement',
                      )
                    : t(
                        'In date order · Paris time',
                        'Par date · Heure de Paris',
                      )}
            </span>
          </div>
          {!failed && events.length > 0 && (
            <p className="results-summary">
              {home
                ? t(
                    `${visible.length} upcoming ideas to get started.`,
                    `${visible.length} prochaines idées pour commencer.`,
                  )
                : t(
                    `Events ${(page - 1) * 12 + 1}–${Math.min(page * 12, events.length)} of ${events.length} · Browse at your own pace.`,
                    `Sorties ${(page - 1) * 12 + 1}–${Math.min(page * 12, events.length)} sur ${events.length} · À découvrir à votre rythme.`,
                  )}
              {!period && (
                <span>
                  {t(
                    ' Choose a date to narrow things down.',
                    ' Choisissez une période pour affiner.',
                  )}
                </span>
              )}
            </p>
          )}
          {failed ? (
            <div className="empty-agenda" role="alert">
              <h3>{t('A brief intermission.', 'Une petite pause.')}</h3>
              <p>
                {t(
                  'The agenda could not load. Please try again shortly.',
                  'L’agenda n’a pas pu se charger. Réessayez dans un instant.',
                )}
              </p>
              <Link className="button" href={`/${locale}/events`}>
                {t('Try again', 'Réessayer')}
              </Link>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-agenda">
              <span className="empty-symbol" aria-hidden="true">
                <SearchMark />
              </span>
              <h3>
                {t(
                  'Nothing for this combination. Yet.',
                  'Rien pour cette combinaison. Pour le moment.',
                )}
              </h3>
              <p>
                {t(
                  'Try another date or remove a filter. Unknown prices are not counted as free.',
                  'Essayez une autre date ou retirez un filtre. Les tarifs inconnus ne comptent pas comme gratuits.',
                )}
              </p>
              {(period || source) && (
                <div className="empty-recovery">
                  {period && (
                    <Link className="text-link" href={href({ period: '' })}>
                      {t('Try all dates', 'Élargir à toutes les dates')}
                    </Link>
                  )}
                  {source && (
                    <Link className="text-link" href={href({ source: '' })}>
                      {t(
                        'Try all organisations',
                        'Élargir à tous les organismes',
                      )}
                    </Link>
                  )}
                </div>
              )}
              <Link className="button" href={`/${locale}/events`}>
                {t('See all events', 'Voir toutes les sorties')}
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="event-days">
              {[...groups].map(([day, dayEvents]) => (
                <section
                  className="event-day"
                  key={day}
                  aria-label={
                    day === 'under-way'
                      ? t('Already under way', 'Déjà commencé')
                      : day
                  }
                >
                  <h3 className="event-day-heading">
                    {day === 'under-way' ? (
                      t('Already under way', 'Déjà commencé')
                    ) : (
                      <time dateTime={day}>
                        {new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          timeZone: 'Europe/Paris',
                        }).format(new Date(`${day}T12:00:00Z`))}
                      </time>
                    )}
                  </h3>
                  <div className="event-grid">
                    {dayEvents.map((e) => (
                      <EventCard
                        key={e.id}
                        event={e}
                        locale={locale}
                        query={query}
                        headingLevel={4}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
          {home && events.length > 6 ? (
            <Link
              className="all-events-link"
              href={`/${locale}/events?${query}`}
            >
              {t('Keep exploring the agenda', 'Continuer dans l’agenda')}
              <ArrowRight size={19} />
            </Link>
          ) : !home && events.length > 12 ? (
            <Pagination
              className="agenda-pagination"
              aria-label={t('Results pages', 'Pages de résultats')}
            >
              <PaginationContent>
                {page > 1 && (
                  <PaginationItem>
                    <PaginationLink
                      href={href({ page: String(page - 1) })}
                      size="default"
                    >
                      ← {t('Previous', 'Précédent')}
                    </PaginationLink>
                  </PaginationItem>
                )}
                <PaginationItem>
                  <span>
                    {page} / {Math.ceil(events.length / 12)}
                  </span>
                </PaginationItem>
                {page * 12 < events.length && (
                  <PaginationItem>
                    <PaginationLink
                      href={href({ page: String(page + 1) })}
                      size="default"
                    >
                      {t('See more events', 'Voir les sorties suivantes')} →
                    </PaginationLink>
                  </PaginationItem>
                )}
              </PaginationContent>
            </Pagination>
          ) : null}
          <div className="source-strip">
            <span>{t('ON THE AGENDA', 'AU PROGRAMME')}</span>
            {[
              ['esn', 'ESN CosmoLyon'],
              ['erasmus-place', 'Erasmus Place'],
              ['crous', 'Crous Lyon'],
              ['lyon2-culture', fr ? 'Culture Lyon 2' : 'Lyon 2 culture'],
            ].map(([id, name]) => (
              <Link key={id} href={href({ source: id })}>
                {name}
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
          <p className="source-note">
            {t(
              'Original event titles. Source and collection date on every detail page.',
              'Titres originaux des événements. Source et date de collecte sur chaque fiche.',
            )}
          </p>
        </section>
        {home && (
          <section className="arrival home-arrival" id="arrival">
            <div>
              <p className="eyebrow">
                02 / {t('YOUR FIRST CHAPTER', 'VOTRE PREMIER CHAPITRE')}
              </p>
              <h2>
                {t('New here?', 'Tout juste arrivé ?')}
                <br />
                <em>
                  {t('You’re in the right place.', 'Vous êtes au bon endroit.')}
                </em>
              </h2>
              <p>
                {t(
                  'Take your first week one step at a time. A few starting points, at your pace.',
                  'Votre première semaine, une étape à la fois. Quelques repères, à votre rythme.',
                )}
              </p>
              <Link className="text-link" href={`/${locale}/student-life`}>
                {t('My first week in Lyon', 'Ma première semaine à Lyon')}
                <ArrowRight size={18} />
              </Link>
            </div>
            <ArrivalChecklist locale={locale} />
          </section>
        )}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
function SearchMark() {
  return <span>↗</span>;
}
