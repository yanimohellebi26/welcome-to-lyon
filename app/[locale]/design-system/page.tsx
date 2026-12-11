import { notFound } from 'next/navigation';
import Link from 'next/link';
import { PageIntro } from '@/components/lyon/page-intro';
import { SiteHeader, SiteFooter } from '@/components/navigation/site-header';
export const metadata = {
  title: 'Design review — Welcome to Lyon',
  robots: { index: false, follow: false },
};
export default async function DesignSystem({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!['fr', 'en'].includes(locale)) notFound();
  const fr = locale === 'fr';
  return (
    <div className="lyon-site" lang={locale}>
      <SiteHeader locale={locale} path="/design-system" />
      <main id="main">
        <PageIntro
          eyebrow={fr ? 'PLANCHE DE VÉRIFICATION' : 'DESIGN REVIEW'}
          title={
            fr
              ? 'Les mêmes repères, partout.'
              : 'The same landmarks, everywhere.'
          }
          description={
            fr
              ? 'Page de contrôle du design. Les éléments ci-dessous sont des démonstrations, pas des événements.'
              : 'Design review page. The elements below are demonstrations, not events.'
          }
        />
        <section className="design-review-section">
          <h2>{fr ? 'Couleurs et lisibilité' : 'Colour and readability'}</h2>
          <div className="design-swatches">
            {['paper', 'surface', 'accent-soft', 'action'].map((token) => (
              <div key={token} className={`design-swatch swatch-${token}`}>
                <span>{token}</span>
              </div>
            ))}
          </div>
          <p>
            {fr
              ? 'Un titre clair, une date lisible : samedi 19 septembre · 18 h 30 · 12 €.'
              : 'A clear title, a readable date: Saturday 19 September · 18:30 · €12.'}
          </p>
        </section>
        <section className="design-review-section">
          <h2>
            {fr ? 'Actions et focus clavier' : 'Actions and keyboard focus'}
          </h2>
          <div className="design-controls">
            <Link className="button" href={`/${locale}/events`}>
              {fr ? 'Ouvrir l’agenda' : 'Open events'}
            </Link>
            <button className="button" disabled>
              {fr ? 'Action indisponible' : 'Unavailable action'}
            </button>
            <Link className="text-link" href={`/${locale}/saved`}>
              {fr ? 'Mes favoris' : 'My saved events'} →
            </Link>
          </div>
          <details className="design-disclosure">
            <summary>
              {fr
                ? 'Vérifier une section repliable'
                : 'Check an expandable section'}
            </summary>
            <p>
              {fr
                ? 'Accessible avec Entrée ou Espace. Le contenu reste lisible sans animation.'
                : 'Use Enter or Space. Content remains readable without animation.'}
            </p>
          </details>
        </section>
        <section className="design-review-section">
          <h2>
            {fr
              ? 'Champ long et agrandissement'
              : 'Long labels and enlargement'}
          </h2>
          <label className="guided-field">
            {fr
              ? 'Choisir le type de sortie pour découvrir Lyon et rencontrer d’autres étudiants'
              : 'Choose a plan to discover Lyon and meet other students'}
            <select defaultValue="student">
              <option value="student">
                {fr
                  ? 'Vie étudiante et rencontres internationales'
                  : 'Student life and international connections'}
              </option>
              <option value="trips">
                {fr ? 'Voyages et excursions' : 'Trips and excursions'}
              </option>
            </select>
          </label>
          <p className="small-note">
            {fr
              ? 'À vérifier au clavier, sur petit écran et avec un zoom de 200 %. Cette page ne constitue pas une validation automatique.'
              : 'Check with a keyboard, small screen and 200% zoom. This page is not an automatic validation.'}
          </p>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
