import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { CorrectionReport } from '@/components/lyon/correction-report';
import { EventActions } from '@/components/lyon/event-actions';
import { isRun, priceLabel } from '@/components/lyon/event-card';
import { EventImage } from '@/components/lyon/event-image';
import { formatDate, longDay, shortDate } from '@/lib/design/dates';
import { categoryLabel } from '@/lib/design/labels';
import { pageMetadata } from '@/lib/design/metadata';
import { nextSession, parisDay } from '@/lib/events/period';
import { resolveEvent } from '@/lib/events/repository';
import { sources } from '@/lib/events/sources';

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const validId = (id: string) => /^[a-f0-9]{24}$/.test(id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const event = validId(id) ? (await resolveEvent(id))?.event : null;
  if (!event) return {};
  return pageMetadata(
    locale,
    `/events/${id}`,
    event.title,
    `${longDay(parisDay(event.start), locale)}, ${event.venue || event.city}`,
  );
}

export default async function Detail({ params, searchParams }: Props) {
  const { locale, id } = await params;
  if (!['en', 'fr'].includes(locale) || !validId(id)) notFound();
  const found = await resolveEvent(id);
  if (!found) notFound();
  const fr = locale === 'fr',
    t = (en: string, french: string) => (fr ? french : en);
  const p = Object.fromEntries(
    Object.entries(await searchParams).filter(
      (x): x is [string, string] => typeof x[1] === 'string',
    ),
  );
  const query = new URLSearchParams(p).toString();
  // Temporary on purpose: an editor can undo the merge.
  if (found.mergedInto)
    redirect(
      `/${locale}/events/${found.mergedInto}${query ? `?${query}` : ''}`,
    );
  // Someone who came from a given day sees the session of that day.
  const day = /^\d{4}-\d{2}-\d{2}$/.test(p.period ?? '') ? p.period : '';
  const e = (day && nextSession(found.event, day)) || found.event;
  const source = sources.find((s) => s.id === e.sourceId);
  const run = isRun(e);
  const time = (value: string) =>
    formatDate(value, locale, { hour: '2-digit', minute: '2-digit' });
  const others = (e.sessions ?? []).filter((s) => s.start !== e.start);
  const place = [e.venue, e.address ?? e.city].filter(Boolean).join(', ');
  const price = priceLabel(e, locale);
  return (
    <div className="lyon-site">
      <SiteHeader
        locale={locale}
        active="events"
        path={`/events/${id}`}
        query={query}
      />
      <main id="main" className="event-detail">
        <Link
          className="text-link detail-back"
          href={`/${locale}/events${query ? `?${query}` : ''}`}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          {t('Back to the events', 'Retour aux sorties')}
        </Link>
        <h1>{e.title}</h1>
        {e.status !== 'scheduled' && (
          <p className="event-status">
            {e.status === 'cancelled'
              ? t('Cancelled', 'Annulé')
              : t(
                  'Postponed: check the new date with the organiser',
                  'Reporté : vérifiez la nouvelle date auprès de l’organisateur',
                )}
          </p>
        )}
        <div className="detail-layout">
          <div className="detail-ticket">
            <dl>
              <div>
                <dt>{t('When', 'Quand')}</dt>
                <dd>
                  <strong>
                    {run
                      ? t(
                          `Until ${shortDate(parisDay(e.end!), locale)}`,
                          `Jusqu’au ${shortDate(parisDay(e.end!), locale)}`,
                        )
                      : longDay(parisDay(e.start), locale)}
                  </strong>
                  <span>
                    {run
                      ? t(
                          'Check opening days and hours with the organiser',
                          'Jours et horaires à vérifier auprès de l’organisateur',
                        )
                      : e.precision === 'date'
                        ? t(
                            'Time not given: check with the organiser',
                            'Horaire non indiqué : vérifiez auprès de l’organisateur',
                          )
                        : `${time(e.start)}${e.end ? ` – ${time(e.end)}` : ''}`}
                  </span>
                </dd>
              </div>
              <div>
                <dt>
                  {e.categories.includes('trips')
                    ? t('Destination', 'Destination')
                    : t('Where', 'Où')}
                </dt>
                <dd>
                  <strong>{e.venue || e.city}</strong>
                  <span>{e.address ?? e.city}</span>
                  {e.departureLocation && (
                    <span>
                      {t('Leaves from', 'Départ')} {e.departureLocation}
                    </span>
                  )}
                  {!e.categories.includes('trips') &&
                    (e.address || e.venue) && (
                      <a
                        className="text-link"
                        href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(e.address ?? place)}`}
                      >
                        {t('Show on a map', 'Voir sur une carte')}
                      </a>
                    )}
                </dd>
              </div>
              <div>
                <dt>{t('Price', 'Prix')}</dt>
                <dd>
                  <strong>
                    {price ||
                      t(
                        'Not given by the organiser',
                        'Non indiqué par l’organisateur',
                      )}
                  </strong>
                  {e.freeForStudents && e.priceText && (
                    <span>
                      {t('Otherwise', 'Sinon')} {e.priceText}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt>{t('Type', 'Type')}</dt>
                <dd>
                  {e.categories.map((c) => categoryLabel(c, locale)).join(', ')}
                </dd>
              </div>
            </dl>
            <a className="button" href={e.sourceUrl}>
              {t('Official page', 'Page officielle')}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <EventActions
              id={id}
              locale={locale}
              day={run ? '' : parisDay(e.start)}
            />
          </div>
          <div>
            <EventImage
              image={e.image}
              title={e.title}
              locale={locale}
              detail
            />
            {e.editorialText?.[fr ? 'fr' : 'en'] && (
              <p>{e.editorialText[fr ? 'fr' : 'en']}</p>
            )}
            {others.length > 0 && (
              <section className="other-dates">
                <h2>{t('Other dates', 'Autres dates')}</h2>
                <ul>
                  {others.slice(0, 12).map((s) => (
                    <li key={s.start}>
                      <Link
                        href={`/${locale}/events/${id}?period=${parisDay(s.start)}`}
                      >
                        {longDay(parisDay(s.start), locale)}
                        {s.start.length > 10 && <span>{time(s.start)}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
                {others.length > 12 && (
                  <p className="small-note">
                    {t(
                      `And ${others.length - 12} more on the official page.`,
                      `Et ${others.length - 12} autres sur la page officielle.`,
                    )}
                  </p>
                )}
              </section>
            )}
            <section className="detail-source">
              <h2>
                {t('Where this comes from', 'D’où vient cette information')}
              </h2>
              <p>
                {t(
                  `${source?.name ?? e.sourceId}, read on ${shortDate(parisDay(e.fetchedAt), locale)}. The organiser may have changed the details since.`,
                  `${source?.name ?? e.sourceId}, lu le ${shortDate(parisDay(e.fetchedAt), locale)}. L’organisateur a pu changer les détails depuis.`,
                )}
              </p>
              {e.editorialEvidence && (
                <p>
                  {t('Corrected on', 'Corrigé le')}{' '}
                  {shortDate(parisDay(e.editorialEvidence.checkedAt), locale)}.{' '}
                  <a href={e.editorialEvidence.url}>
                    {t('Reference', 'Référence')}
                  </a>
                </p>
              )}
              <CorrectionReport eventId={id} locale={locale} />
            </section>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
