'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
export function RouteState({
  kind,
  retry,
}: {
  kind: 'loading' | 'error' | 'missing';
  retry?: () => void;
}) {
  const path = usePathname();
  const locale = path?.split('/')[1] === 'en' ? 'en' : 'fr';
  const fr = locale === 'fr';
  const loading = kind === 'loading';
  return (
    <div className="lyon-site route-state" lang={locale}>
      <main id="main" aria-busy={loading}>
        <Link className="text-link" href={`/${locale}/events`}>
          <ArrowLeft size={18} />
          {fr ? 'Revenir à l’agenda' : 'Back to events'}
        </Link>
        <section className="route-state-panel" aria-labelledby="state-title">
          <p className="eyebrow">WELCOME TO LYON</p>
          <h1 id="state-title">
            {loading
              ? fr
                ? 'Un instant…'
                : 'Just a moment…'
              : kind === 'missing'
                ? fr
                  ? 'Cette page est introuvable.'
                  : 'This page could not be found.'
                : fr
                  ? 'La page n’a pas pu se charger.'
                  : 'This page could not load.'}
          </h1>
          <p role={kind === 'error' ? 'alert' : loading ? 'status' : undefined}>
            {loading
              ? fr
                ? 'Nous préparons les informations demandées.'
                : 'We’re preparing the information you requested.'
              : kind === 'missing'
                ? fr
                  ? 'Le lien a peut-être changé ou cette sortie n’est plus disponible. Retrouvez les autres sorties dans l’agenda.'
                  : 'The link may have changed or this event is no longer available. Find other plans in the agenda.'
                : fr
                  ? 'Réessayez sur cette page : votre recherche reste dans l’adresse. Vous pouvez aussi revenir à l’agenda.'
                  : 'Try this page again: your search stays in the address. You can also return to the agenda.'}
          </p>
          {retry && (
            <button className="button" onClick={retry}>
              <RefreshCw size={18} />
              {fr ? 'Réessayer' : 'Try again'}
            </button>
          )}
          {loading && (
            <div className="loading-placeholder" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
