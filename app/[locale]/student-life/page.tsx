import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { ArrivalSteps } from '@/components/lyon/arrival-steps';
import { PageIntro } from '@/components/lyon/page-intro';
import { Photo } from '@/components/lyon/photo';
import { pageMetadata } from '@/lib/design/metadata';
import { parisDay } from '@/lib/events/period';

type Props = { params: Promise<{ locale: string }> };
export const dynamic = 'force-dynamic';
const text = (fr: boolean) =>
  fr
    ? {
        title: 'S’installer à Lyon',
        lead: 'Visa, logement, santé, transports : ce qu’il faut faire, dans l’ordre, avec le prix et le lien officiel de chaque démarche.',
      }
    : {
        title: 'Settling in Lyon',
        lead: 'Visa, housing, health, transport: what to do and in which order, with the cost and the official link for each step.',
      };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, lead } = text(locale === 'fr');
  return pageMetadata(locale, '/student-life', title, lead);
}
export default async function SettleIn({ params }: Props) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const { title, lead } = text(locale === 'fr');
  return (
    <div className="lyon-site">
      <SiteHeader locale={locale} active="student-life" path="/student-life" />
      <main id="main">
        <PageIntro title={title} description={lead}>
          <Photo
            name="velov"
            locale={locale}
            sizes="(max-width: 800px) 100vw, 40vw"
            priority
          />
        </PageIntro>
        <ArrivalSteps locale={locale} today={parisDay(new Date())} />
      </main>
      <SiteFooter locale={locale} photo={['velov']} />
    </div>
  );
}
