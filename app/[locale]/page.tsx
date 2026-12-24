import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { ArrivalForm } from '@/components/lyon/arrival-form';
import { DayStrip } from '@/components/lyon/day-strip';
import { EventCard, isRun } from '@/components/lyon/event-card';
import { MeetupList } from '@/components/lyon/meetups';
import { NextSteps } from '@/components/lyon/next-steps';
import { Photo } from '@/components/lyon/photo';
import { longDay } from '@/lib/design/dates';
import { pageMetadata } from '@/lib/design/metadata';
import type { EventRecord } from '@/lib/events/domain';
import { addDays, parisDay } from '@/lib/events/period';
import { listEvents } from '@/lib/events/repository';
import { meetupsOn } from '@/lib/groups/groups';

type Props = { params: Promise<{ locale: string }> };
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === 'fr'
    ? pageMetadata(
        locale,
        '',
        'Étudier à Lyon : par où commencer',
        'Vos démarches d’arrivée dans l’ordre, les associations ouvertes aux nouveaux et les sorties de la semaine à Lyon.',
      )
    : pageMetadata(
        locale,
        '',
        'Studying in Lyon: where to start',
        'Your arrival steps in order, the associations open to newcomers and this week’s events in Lyon.',
      );
}

/** What suits someone new and on a student budget comes first. */
function score(e: EventRecord) {
  return (
    (e.priceCents === 0 || e.freeForStudents ? 3 : 0) +
    (['student', 'social', 'languages'].some((c) => e.categories.includes(c))
      ? 3
      : 0) +
    (e.precision === 'datetime' ? 2 : 0) +
    (['music', 'nightlife', 'sport'].some((c) => e.categories.includes(c))
      ? 1
      : 0)
  );
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!['fr', 'en'].includes(locale)) notFound();
  const fr = locale === 'fr';
  const today = parisDay(new Date());
  const weekday = ((new Date(today).getUTCDay() + 6) % 7) + 1;
  let events: EventRecord[] | null = null;
  try {
    events = (await listEvents()).filter((e) => !isRun(e));
  } catch {
    // The steps and the meet-ups do not depend on the catalogue.
  }
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i))
    .map((day) => ({
      day,
      list: (events ?? [])
        .filter((e) => parisDay(e.start) === day)
        .sort((a, b) => score(b) - score(a))
        .slice(0, 4)
        .sort((a, b) => a.start.localeCompare(b.start)),
    }))
    .filter((d) => d.list.length)
    .slice(0, 3);
  const meetups = meetupsOn(weekday).slice(0, 5);
  return (
    <div className="lyon-site">
      <SiteHeader locale={locale} active="home" />
      <main id="main">
        <section className="hero">
          <Photo name="berges" locale={locale} sizes="100vw" priority />
          <div className="hero-panel">
            <h1>
              {fr
                ? 'Étudier à Lyon : par où commencer'
                : 'Studying in Lyon: where to start'}
            </h1>
            <p>
              {fr
                ? 'Dites-nous d’où vous venez et quand vous arrivez. La liste de vos démarches s’adapte, avec les dates.'
                : 'Tell us where you come from and when you arrive. Your list of steps adapts, with the dates.'}
            </p>
            <ArrivalForm locale={locale} />
          </div>
        </section>
        <NextSteps locale={locale} today={today} />
        <section aria-labelledby="week-title">
          <div className="section-heading">
            <h2 id="week-title">
              {fr ? 'Les prochains jours à Lyon' : 'The next few days in Lyon'}
            </h2>
            <Link className="text-link" href={`/${locale}/events`}>
              {fr ? 'Toutes les sorties' : 'All events'}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <DayStrip
            locale={locale}
            today={today}
            days={14}
            selected=""
            href={(day) => `/${locale}/events?period=${day}`}
          />
          {events === null ? (
            <p role="alert">
              {fr
                ? 'Les sorties ne se chargent pas. Réessayez dans un instant.'
                : 'Events are not loading. Try again in a moment.'}
            </p>
          ) : (
            days.map(({ day, list }) => (
              <section className="event-day" key={day}>
                <h3>{longDay(day, locale)}</h3>
                <div>
                  {list.map((e) => (
                    <EventCard
                      key={e.id}
                      event={e}
                      locale={locale}
                      query={`period=${day}`}
                      headingLevel={4}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </section>
        <section className="split" aria-labelledby="meet-title">
          <Photo
            name="gradins"
            locale={locale}
            sizes="(max-width: 800px) 100vw, 45vw"
          />
          <div>
            <h2 id="meet-title">
              {fr ? 'Rencontrer du monde' : 'Meet people'}
            </h2>
            <p>
              {fr
                ? `Des rendez-vous qui reviennent chaque semaine, ouverts à tous. Voici ceux du ${longDay(today, locale).split(' ')[0]}. Certains s’arrêtent pendant les vacances : vérifiez avant de vous déplacer.`
                : `Regular meet-ups, open to everyone. These are the ${longDay(today, locale).split(/[ ,]/)[0]} ones. Some stop during the holidays: check before you go.`}
            </p>
            <MeetupList items={meetups} locale={locale} />
            <Link className="button" href={`/${locale}/explore`}>
              {fr ? 'Voir toute la semaine' : 'See the whole week'}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} photo={['berges', 'gradins']} />
    </div>
  );
}
