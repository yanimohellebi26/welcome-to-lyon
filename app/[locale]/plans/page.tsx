import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
import Link from 'next/link';
import { PageIntro } from '@/components/lyon/page-intro';
import { notFound } from 'next/navigation';
import { parsePlan } from '@/lib/saved/ids';
import { findEvent } from '@/lib/events/repository';
import { upcoming } from '@/lib/events/domain';
export const metadata = {
  title: 'Shared shortlist — Welcome to Lyon',
  robots: { index: false, follow: false },
};
export default async function Plan({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ items?: string }>;
}) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const { items = '' } = await searchParams;
  const ids = parsePlan(items);
  const fr = locale === 'fr';
  if (!ids) notFound();
  const events = await Promise.all(ids.map(findEvent));
  return (
    <div className="lyon-site" lang={locale}>
      <SiteHeader
        locale={locale}
        active="saved"
        path="/plans"
        query={`items=${ids.join(',')}`}
      />
      <main id="main" className="event-detail">
        <PageIntro
          eyebrow={
            fr ? 'LYON / À DÉCOUVRIR ENSEMBLE' : 'LYON / BETTER TOGETHER'
          }
          title={
            fr ? (
              <>
                De belles idées,
                <br />
                <em>à partager.</em>
              </>
            ) : (
              <>
                Good plans,
                <br />
                <em>better together.</em>
              </>
            )
          }
          description={
            fr
              ? 'Une sélection d’événements publics partagée avec vous. Aucun favori personnel n’est exposé.'
              : 'A selection of public events shared with you. No other personal saves are exposed.'
          }
        />
        <div className="saved-list">
          {events.map((e, i) => (
            <article className="saved-row" key={ids[i]}>
              {e ? (
                <div>
                  <Link href={`/${locale}/events/${e.id}`}>
                    <h2>{e.title}</h2>
                  </Link>
                  <p>
                    {e.venue} ·{' '}
                    {new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
                      dateStyle: 'medium',
                      timeZone: 'Europe/Paris',
                    }).format(new Date(e.start))}
                  </p>
                  {(e.status === 'cancelled' || !upcoming(e)) && (
                    <p>
                      {fr
                        ? 'Événement passé ou annulé'
                        : 'Past or cancelled event'}
                    </p>
                  )}
                </div>
              ) : (
                <p>
                  {fr
                    ? 'Un événement de cette sélection n’est plus disponible.'
                    : 'An event in this shortlist is no longer available.'}
                </p>
              )}
            </article>
          ))}
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
