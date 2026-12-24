import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { PageIntro } from '@/components/lyon/page-intro';
import { SavedEvents } from '@/components/lyon/saved-events';
import { pageMetadata } from '@/lib/design/metadata';

type Props = { params: Promise<{ locale: string }> };
const text = (fr: boolean) =>
  fr
    ? {
        title: 'Vos sorties enregistrées',
        lead: 'Elles restent sur cet appareil. Vous pouvez envoyer la liste à vos amis avec un lien.',
      }
    : {
        title: 'Your saved events',
        lead: 'They stay on this device. You can send the list to friends with a link.',
      };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, lead } = text(locale === 'fr');
  return pageMetadata(locale, '/saved', title, lead);
}
export default async function Saved({ params }: Props) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const { title, lead } = text(locale === 'fr');
  return (
    <div className="lyon-site">
      <SiteHeader locale={locale} active="saved" path="/saved" />
      <main id="main">
        <PageIntro title={title} description={lead} />
        <SavedEvents locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
