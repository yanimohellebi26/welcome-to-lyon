import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { PageIntro } from '@/components/lyon/page-intro';
import { SavedRow } from '@/components/lyon/saved-row';
import { findEvent } from '@/lib/events/repository';
import { parsePlan } from '@/lib/saved/ids';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ items?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title:
      (await params).locale === 'fr'
        ? 'Sorties partagées avec vous | Welcome to Lyon'
        : 'Events shared with you | Welcome to Lyon',
    robots: { index: false, follow: false },
  };
}
export default async function Plan({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const { items = '' } = await searchParams;
  const fr = locale === 'fr';
  // A link without a readable list explains itself instead of answering 404.
  const ids = parsePlan(items) ?? [];
  const events = await Promise.all(ids.map(findEvent));
  return (
    <div className="lyon-site">
      <SiteHeader
        locale={locale}
        active="saved"
        path="/plans"
        query={ids.length ? `items=${ids.join(',')}` : ''}
      />
      <main id="main">
        <PageIntro
          title={fr ? 'Sorties partagées avec vous' : 'Events shared with you'}
        />
        {ids.length ? (
          <ul className="saved-list">
            {events.map((e, i) => (
              <li key={ids[i]}>
                <SavedRow event={e} locale={locale} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-agenda">
            <h2>{fr ? 'Ce lien est incomplet' : 'This link is incomplete'}</h2>
            <p>
              {fr
                ? 'Demandez à la personne de vous renvoyer le lien entier.'
                : 'Ask the person to send you the whole link again.'}
            </p>
            <Link className="button" href={`/${locale}/events`}>
              {fr ? 'Voir les sorties' : 'See the events'}
            </Link>
          </div>
        )}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
