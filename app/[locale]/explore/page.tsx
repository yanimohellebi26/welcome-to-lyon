import Link from 'next/link';
import { PageIntro } from '@/components/lyon/page-intro';
import { notFound } from 'next/navigation';
import {
  ArrowUpRight,
  Music2,
  Moon,
  Users,
  Palette,
  Dumbbell,
  GraduationCap,
  Compass,
} from 'lucide-react';
import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
export default async function Explore({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const fr = locale === 'fr';
  const entries = [
    {
      icon: Compass,
      category: 'trips',
      en: 'Trips & excursions',
      fr: 'Voyages & excursions',
      enText: 'Explore beyond Lyon, with departures from the city.',
      frText: 'Partir découvrir ailleurs, au départ de Lyon.',
    },
    {
      icon: Music2,
      category: 'music',
      en: 'Music & live shows',
      fr: 'Musique & concerts',
      enText: 'A place in front of the stage.',
      frText: 'Une place devant la scène.',
    },
    {
      icon: Users,
      category: 'social',
      en: 'Meet people',
      fr: 'Faire des rencontres',
      enText: 'Share an activity. Start a conversation.',
      frText: 'Partager une activité. Engager la conversation.',
    },
    {
      icon: Moon,
      category: 'nightlife',
      en: 'After dark',
      fr: 'Lyon, la nuit',
      enText: 'Parties and evenings out.',
      frText: 'Les soirées et les nuits à prolonger.',
    },
    {
      icon: Palette,
      category: 'culture',
      en: 'Culture & discovery',
      fr: 'Culture & découvertes',
      enText: 'Make room for something different.',
      frText: 'Faire une place à la curiosité.',
    },
    {
      icon: Dumbbell,
      category: 'sport',
      en: 'Sport & outdoors',
      fr: 'Sport & plein air',
      enText: 'Find the next dated sporting activities.',
      frText: 'Retrouver les prochaines activités sportives datées.',
    },
    {
      icon: GraduationCap,
      category: 'student',
      en: 'Student & Erasmus life',
      fr: 'Vie étudiante & Erasmus',
      enText: 'Campus, associations and new connections.',
      frText: 'Campus, associations et nouvelles rencontres.',
    },
  ];
  return (
    <div className="lyon-site" lang={locale}>
      <SiteHeader locale={locale} active="explore" path="/explore" />
      <main id="main">
        <PageIntro
          eyebrow={
            fr ? 'LYON / SUIVRE SA CURIOSITÉ' : 'LYON / FOLLOW YOUR CURIOSITY'
          }
          title={
            fr ? (
              <>
                À chaque envie,
                <br />
                <em>une nouvelle découverte.</em>
              </>
            ) : (
              <>
                Every mood,
                <br />
                <em>a new discovery.</em>
              </>
            )
          }
          description={
            fr
              ? 'Un concert, une rencontre ou une escapade : choisissez votre point de départ.'
              : 'A concert, a new connection or a trip: choose where to begin.'
          }
        />
        <div className="explore-grid">
          {entries.map((entry) => (
            <Link
              className={`explore-tile explore-${entry.category}`}
              href={
                entry.category === 'nightlife'
                  ? `/${locale}/nightlife`
                  : `/${locale}/events?category=${entry.category}`
              }
              key={entry.category}
            >
              <span className="explore-icon">
                <entry.icon size={25} />
              </span>
              <div>
                <h2>{fr ? entry.fr : entry.en}</h2>
                <p>{fr ? entry.frText : entry.enText}</p>
              </div>
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
        <Link className="text-link" href={`/${locale}/student-life`}>
          {fr
            ? 'Besoin de repères pour votre arrivée ?'
            : 'Looking for a little help settling in?'}
          <ArrowUpRight size={18} />
        </Link>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
