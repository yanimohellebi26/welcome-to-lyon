import { EventImage } from '@/components/lyon/event-image';
import { CorrectionReport } from '@/components/lyon/correction-report';
import { EventActions } from '@/components/lyon/event-actions';
import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
import { eventTime, categoryLabel } from '@/lib/design/labels';
import {
  Clock3,
  MapPin,
  Ticket,
  ArrowLeft,
  ArrowUpRight,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { resolveEvent } from '@/lib/events/repository';
import { sources } from '@/lib/events/sources';
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, id } = await params;
  if (!['en', 'fr'].includes(locale) || !/^[a-f0-9]{24}$/.test(id)) notFound();
  const found = await resolveEvent(id);
  if (!found) notFound();
  const e = found.event;
  const p = await searchParams,
    fr = locale === 'fr',
    t = (a: string, b: string) => (fr ? b : a);
  const query = new URLSearchParams(
    Object.entries(p).filter(
      (x): x is [string, string] => typeof x[1] === 'string',
    ),
  ).toString();
  // Temporary on purpose: an editor can undo the merge.
  if (found.mergedInto)
    redirect(
      `/${locale}/events/${found.mergedInto}${query ? `?${query}` : ''}`,
    );
  const source = sources.find((s) => s.id === e.sourceId),
    night = e.categories.includes('nightlife');
  const fmt = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
      ...options,
      timeZone: 'Europe/Paris',
    }).format(new Date(date));
  return (
    <div lang={locale} className={`lyon-site ${night ? 'night-mode' : ''}`}>
      <SiteHeader
        locale={locale}
        active={night ? 'nightlife' : 'events'}
        path={`/events/${id}`}
        query={query}
      />
      <main id="main" className="event-detail">
        <Link
          className="text-link detail-back"
          href={`/${locale}/events${query ? `?${query}` : ''}`}
        >
          <ArrowLeft size={17} />
          {t('Back to my results', 'Retour à mes résultats')}
        </Link>
        <div className="detail-layout">
          <div>
            <section className="detail-heading motion-enter">
              <p className="eyebrow">
                {e.categories.map((c) => categoryLabel(c, locale)).join(' / ')}
              </p>
              <h1>{e.title}</h1>
              <p className="detail-subtitle">
                <MapPin size={19} />
                {e.categories.includes('trips')
                  ? `${t('Destination', 'Destination')} : ${e.venue}`
                  : `${e.venue} · ${e.city}`}
              </p>
              {e.status !== 'scheduled' && (
                <p className="event-status">
                  {e.status === 'cancelled'
                    ? t('Cancelled', 'Annulé')
                    : t(
                        'Postponed — check the revised date',
                        'Reporté — vérifiez la nouvelle date',
                      )}
                </p>
              )}
              <EventActions id={id} locale={locale} />
            </section>
            <EventImage
              image={e.image}
              title={e.title}
              locale={locale}
              detail
            />
            <section className="detail-editorial">
              <h2>{t('Before you go', 'Avant d’y aller')}</h2>
              {e.editorialText?.[fr ? 'fr' : 'en'] && (
                <p>{e.editorialText[fr ? 'fr' : 'en']}</p>
              )}
              <p>
                {t(
                  'Find the published date and venue here. The organiser’s page has the latest booking and admission conditions.',
                  'Retrouvez ici la date et le lieu annoncés. La page de l’organisateur précise les dernières conditions d’inscription et d’entrée.',
                )}
              </p>
              {night && (
                <p>
                  {t(
                    'Dress code and age restrictions: not specified in the collected information. Check with the organiser before booking.',
                    'Tenue et limite d’âge : non précisées dans les informations collectées. À vérifier auprès de l’organisateur avant de réserver.',
                  )}
                </p>
              )}
              <p className="small-note">
                <Info size={16} className="inline-icon" />
                {t(
                  'Times are shown in Lyon local time (Europe/Paris).',
                  'Les horaires sont affichés à l’heure de Lyon (Europe/Paris).',
                )}
              </p>
            </section>
          </div>
          <aside
            className="detail-ticket"
            aria-label={t(
              'Event details and booking',
              'Détails et réservation',
            )}
          >
            <div className="ticket-date">
              <strong>{fmt(e.start, { day: '2-digit' })}</strong>
              <div>
                <span>{fmt(e.start, { weekday: 'long' })}</span>
                <span>{fmt(e.start, { month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
            <dl className="detail-facts">
              <div>
                <Clock3 size={19} />
                <div>
                  <dt>{t('When', 'Quand')}</dt>
                  <dd>
                    {eventTime(e.start, e.precision, locale)}
                    {e.end && e.precision === 'datetime'
                      ? ` → ${eventTime(e.end, e.precision, locale)}`
                      : ''}
                  </dd>
                  {e.end &&
                    fmt(e.end, { dateStyle: 'short' }) !==
                      fmt(e.start, { dateStyle: 'short' }) && (
                      <dd className="small-note">
                        {t('Ends', 'Fin le')}{' '}
                        {fmt(e.end, { dateStyle: 'long' })}
                      </dd>
                    )}
                </div>
              </div>
              <div>
                <MapPin size={19} />
                <div>
                  <dt>
                    {e.categories.includes('trips')
                      ? t('Destination', 'Destination')
                      : t('Where', 'Où')}
                  </dt>
                  <dd>{e.venue}</dd>
                  <dd className="small-note">{e.city}</dd>
                  {e.departureLocation && (
                    <dd>
                      {t('Departure / return', 'Départ / retour')} :{' '}
                      {e.departureLocation}
                    </dd>
                  )}
                </div>
              </div>
              <div>
                <Ticket size={19} />
                <div>
                  <dt>{t('Admission', 'Entrée')}</dt>
                  <dd>
                    {e.priceCents === null
                      ? t('Price not announced', 'Tarif non annoncé')
                      : e.priceCents === 0
                        ? t('Free', 'Gratuit')
                        : `${e.priceCents / 100} €`}
                  </dd>
                  <dd className="small-note">
                    {t(
                      'Conditions to confirm with the organiser.',
                      'Conditions à confirmer auprès de l’organisateur.',
                    )}
                  </dd>
                </div>
              </div>
            </dl>
            <a className="button" href={e.sourceUrl}>
              {t(
                'Official details & booking',
                'Infos et réservation officielles',
              )}
              <ArrowUpRight size={18} />
            </a>
            {e.editorialEvidence && (
              <p className="source-note">
                {t(
                  'Documented editorial correction',
                  'Correction éditoriale documentée',
                )}{' '}
                · {fmt(e.editorialEvidence.checkedAt, { dateStyle: 'medium' })}.{' '}
                <a className="text-link" href={e.editorialEvidence.url}>
                  {t('Correction reference', 'Référence de correction')}
                </a>
              </p>
            )}
            <p className="source-note">
              {t('Source', 'Source')} : {source?.name ?? e.sourceId}.{' '}
              {t('Collected', 'Collecté le')}{' '}
              {fmt(e.fetchedAt, { dateStyle: 'medium', timeStyle: 'short' })}.{' '}
              {t(
                'Collection is not an editorial verification of every detail.',
                'La collecte ne constitue pas une vérification éditoriale de chaque information.',
              )}
            </p>
          </aside>
        </div>
        <CorrectionReport eventId={id} locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
