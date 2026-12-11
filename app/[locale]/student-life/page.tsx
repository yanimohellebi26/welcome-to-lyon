import Link from 'next/link';
import { EditorialImage } from '@/components/lyon/editorial-image';
import { notFound } from 'next/navigation';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { ArrivalChecklist } from '@/components/lyon/arrival-checklist';
import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
import { EventCard } from '@/components/lyon/event-card';
import { listEvents } from '@/lib/events/repository';
export default async function StudentLife({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!['en', 'fr'].includes(locale)) notFound();
  const fr = locale === 'fr',
    t = (a: string, b: string) => (fr ? b : a);
  let events: Awaited<ReturnType<typeof listEvents>> = [],
    failed = false;
  try {
    events = (await listEvents('', 'student')).slice(0, 4);
  } catch {
    failed = true;
  }
  return (
    <div className="lyon-site practical-mode" lang={locale}>
      <SiteHeader locale={locale} active="student-life" path="/student-life" />
      <main id="main">
        <section className="practical-intro page-intro-illustrated">
          <div>
            <p className="eyebrow">
              LYON / {t('THE FIRST CHAPTER', 'LE PREMIER CHAPITRE')}
            </p>
            <h1>
              {t('Unpack. Breathe.', 'Posez vos valises.')}
              <br />
              <em>{t('You’re home.', 'Prenez vos repères.')}</em>
            </h1>
            <p className="intro-copy">
              {t(
                'A new campus, new faces, a new routine. Start with a few useful steps, then make some room for discovery.',
                'Un nouveau campus, des rencontres, un autre quotidien. Quelques étapes utiles, puis une place pour la découverte.',
              )}
            </p>
            <a className="text-link" href="#arrival">
              {t(
                'My first-week checklist',
                'Ma liste pour la première semaine',
              )}
              <ArrowRight size={18} />
            </a>
          </div>
          <figure>
            <EditorialImage
              kind="students"
              alt={t(
                'Illustration of four students meeting by the river in Lyon',
                'Illustration de quatre étudiants faisant connaissance au bord du fleuve à Lyon',
              )}
            />
            <figcaption>
              {t(
                'AI-generated illustration · imagined student-life scene',
                'Illustration générée par IA · scène de vie étudiante imaginée',
              )}
            </figcaption>
          </figure>
        </section>
        <section className="arrival" id="arrival">
          <div>
            <p className="eyebrow">
              01 / {t('ONE STEP AT A TIME', 'UNE ÉTAPE À LA FOIS')}
            </p>
            <h2>
              {t('A first week', 'Une première semaine')}
              <br />
              <em>{t('at your own pace.', 'à votre rythme.')}</em>
            </h2>
            <p>
              {t(
                'Choose the steps that fit your situation. Your progress stays on this device.',
                'Choisissez les étapes adaptées à votre situation. Votre progression reste sur cet appareil.',
              )}
            </p>
            <a
              className="text-link"
              href="https://www.lyoncampus.com/etudier/etudiants-internationaux"
            >
              {t(
                'Official arrival information',
                'Informations officielles sur votre arrivée',
              )}
              <ArrowUpRight size={18} />
            </a>
          </div>
          <ArrivalChecklist locale={locale} />
        </section>
        <section>
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                02 / {t('MAKE A CONNECTION', 'CRÉEZ DES LIENS')}
              </p>
              <h2>{t('Your next encounter', 'Vos prochaines rencontres')}</h2>
            </div>
            <Link
              className="text-link"
              href={`/${locale}/events?category=student`}
            >
              {t('All student events', 'Toutes les sorties étudiantes')}
              <ArrowRight size={18} />
            </Link>
          </div>
          {failed ? (
            <p role="alert">
              {t(
                'Student events could not load. Please try again.',
                'Les sorties étudiantes n’ont pas pu se charger. Réessayez.',
              )}
            </p>
          ) : events.length ? (
            <div className="event-grid">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  locale={locale}
                  query="category=student"
                />
              ))}
            </div>
          ) : (
            <div className="empty-agenda">
              <h3>
                {t(
                  'The next dates are on their way.',
                  'Les prochaines dates se préparent.',
                )}
              </h3>
              <p>
                {t(
                  'No upcoming student events match right now. Explore the full agenda.',
                  'Aucune sortie étudiante à venir pour le moment. Découvrez le reste de l’agenda.',
                )}
              </p>
              <Link className="button" href={`/${locale}/events`}>
                {t('Explore the agenda', 'Explorer l’agenda')}
              </Link>
            </div>
          )}
        </section>
        <section>
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                03 / {t('USEFUL CONNECTIONS', 'LES BONS CONTACTS')}
              </p>
              <h2>{t('A good place to begin', 'Pour bien commencer')}</h2>
            </div>
          </div>
          <div className="resources">
            <a href="https://www.esnlyon.org/" className="resource">
              <span className="resource-number">01</span>
              <div>
                <p className="eyebrow">ESN CosmoLyon</p>
                <h3>{t('Find an association', 'Trouver une association')}</h3>
                <p>
                  {t(
                    'Explore the association’s membership and ways to get involved. Find its dated events in our agenda.',
                    'Découvrez l’adhésion et les possibilités de participation à l’association. Ses événements datés sont dans notre agenda.',
                  )}
                </p>
              </div>
              <ArrowUpRight size={20} />
            </a>
            <a
              href="https://www.lyoncampus.com/etudier/etudiants-internationaux"
              className="resource"
            >
              <span className="resource-number">02</span>
              <div>
                <p className="eyebrow">Lyon Campus</p>
                <h3>{t('Find your bearings', 'Prendre ses repères')}</h3>
                <p>
                  {t(
                    'Official information for international students, from university contacts to language learning.',
                    'Les informations officielles pour les étudiants internationaux : contacts universitaires et apprentissage du français.',
                  )}
                </p>
              </div>
              <ArrowUpRight size={20} />
            </a>
          </div>
          <p className="source-note">
            {t(
              'Practical source pages reviewed 10 September 2026. Independent guide; no affiliation with these organisations.',
              'Pages sources pratiques consultées le 10 septembre 2026. Guide indépendant, sans affiliation à ces organismes.',
            )}
          </p>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
