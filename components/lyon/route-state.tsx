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
          {fr ? 'Voir les sorties' : 'See the events'}
        </Link>
        <section className="route-state-panel" aria-labelledby="state-title">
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
                ? 'La page se charge.'
                : 'The page is loading.'
              : kind === 'missing'
                ? fr
                  ? 'Le lien a changé, ou cette sortie n’est plus au programme.'
                  : 'The link has changed, or this event is no longer listed.'
                : fr
                  ? 'Réessayez : votre recherche est gardée.'
                  : 'Try again: your search is kept.'}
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
