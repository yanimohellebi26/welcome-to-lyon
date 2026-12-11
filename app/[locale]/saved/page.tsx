import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
import Link from 'next/link';
import { PageIntro } from '@/components/lyon/page-intro';
import { notFound } from 'next/navigation';
import { SavedEvents } from '@/components/lyon/saved-events';
export default async function Saved({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  return (
    <div className="lyon-site" lang={locale}>
      <SiteHeader locale={locale} active="saved" path="/saved" />
      <main id="main" className="event-detail">
        <Link className="text-link" href={`/${locale}/events`}>
          ← {locale === 'fr' ? 'Les sorties' : 'Explore events'}
        </Link>
        <PageIntro
          eyebrow={
            locale === 'fr' ? 'LYON / VOTRE CARNET' : 'LYON / YOUR NOTEBOOK'
          }
          title={
            locale === 'fr' ? (
              <>
                Les sorties qui
                <br />
                <em>vous donnent envie.</em>
              </>
            ) : (
              <>
                The plans you
                <br />
                <em>want to keep.</em>
              </>
            )
          }
        />
        <SavedEvents locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
