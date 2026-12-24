import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/navigation/site-header';
import { GroupList } from '@/components/lyon/group-list';
import { MeetupList } from '@/components/lyon/meetups';
import { PageIntro } from '@/components/lyon/page-intro';
import { Photo } from '@/components/lyon/photo';
import { formatDate } from '@/lib/design/dates';
import { pageMetadata } from '@/lib/design/metadata';
import { addDays, parisDay } from '@/lib/events/period';
import { allGroups, meetupsOn } from '@/lib/groups/groups';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const text = (fr: boolean) =>
  fr
    ? {
        title: 'Rencontrer du monde à Lyon',
        lead: 'Cafés de langues, sport, jeux, bénévolat : les associations où l’on peut venir sans connaître personne.',
      }
    : {
        title: 'Meet people in Lyon',
        lead: 'Language cafés, sport, games, volunteering: associations you can join without knowing anyone.',
      };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, lead } = text(locale === 'fr');
  return pageMetadata(locale, '/explore', title, lead);
}
export default async function Meet({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const fr = locale === 'fr';
  const { title, lead } = text(fr);
  const today = parisDay(new Date());
  const now = ((new Date(today).getUTCDay() + 6) % 7) + 1;
  const asked = Number((await searchParams).day);
  const day = asked >= 1 && asked <= 7 && asked % 1 === 0 ? asked : now;
  const name = (d: number, style: 'long' | 'short') =>
    formatDate(addDays(today, d - now), locale, { weekday: style });
  const meetups = meetupsOn(day);
  return (
    <div className="lyon-site">
      <SiteHeader
        locale={locale}
        active="explore"
        path="/explore"
        query={day === now ? '' : `day=${day}`}
      />
      <main id="main">
        <PageIntro title={title} description={lead}>
          <Photo
            name="gradins"
            locale={locale}
            sizes="(max-width: 800px) 100vw, 40vw"
            priority
          />
        </PageIntro>
        <section aria-labelledby="regular">
          <h2 id="regular">
            {fr
              ? 'Chaque semaine, ouvert à tous'
              : 'Every week, open to everyone'}
          </h2>
          <nav
            className="week-tabs"
            aria-label={fr ? 'Choisir un jour' : 'Choose a day'}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <Link
                key={d}
                href={`/${locale}/explore?day=${d}`}
                scroll={false}
                aria-current={d === day ? 'date' : undefined}
                aria-label={name(d, 'long')}
              >
                {name(d, 'short')}
                <span>{meetupsOn(d).length}</span>
              </Link>
            ))}
          </nav>
          <MeetupList items={meetups} locale={locale} />
          <p className="small-note">
            {fr
              ? 'Certains rendez-vous s’arrêtent pendant les vacances. Vérifiez auprès de l’association avant de vous déplacer.'
              : 'Some meet-ups stop during the holidays. Check with the association before you go.'}
          </p>
        </section>
        <section aria-labelledby="groups">
          <h2 id="groups">{fr ? 'Les associations' : 'Associations'}</h2>
          <GroupList groups={allGroups} locale={locale} />
        </section>
      </main>
      <SiteFooter locale={locale} photo={['gradins']} />
    </div>
  );
}
