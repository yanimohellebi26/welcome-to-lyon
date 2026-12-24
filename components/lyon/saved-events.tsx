'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSaved, toggleSaved } from './saved-store';
import type { EventRecord } from '@/lib/events/domain';
import { SavedRow } from './saved-row';
export function SavedEvents({ locale }: { locale: string }) {
  const { ids, ready, unavailable } = useSaved();
  const [events, setEvents] = useState<Record<string, EventRecord | null>>({});
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const fr = locale === 'fr';
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    async function load() {
      const results: Record<string, EventRecord | null> = {};
      let hadError = false;
      for (let i = 0; i < ids.length; i += 8) {
        await Promise.all(
          ids.slice(i, i + 8).map(async (id) => {
            try {
              const r = await fetch(`/api/events/${id}`, {
                signal: controller.signal,
              });
              if (r.status === 404) {
                results[id] = null;
                return;
              }
              if (!r.ok) throw new Error('Unavailable');
              const data = (await r.json()) as { event: EventRecord };
              results[id] = data.event;
            } catch {
              hadError = true;
            }
          }),
        );
        if (controller.signal.aborted) return;
      }
      setEvents(results);
      setFailed(hadError);
    }
    void load();
    return () => controller.abort();
  }, [ids, ready]);
  async function share() {
    const url = new URL(`/${locale}/plans`, window.location.origin);
    url.searchParams.set('items', ids.slice(0, 50).join(','));
    setShareUrl(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setMessage(
        fr
          ? 'Lien copié. Toute personne qui le reçoit voit cette liste.'
          : 'Link copied. Anyone who has it can see this list.',
      );
    } catch {
      setMessage(fr ? 'Copiez le lien ci-dessous.' : 'Copy the link below.');
    }
  }
  if (!ready) return <p>{fr ? 'Chargement…' : 'Loading…'}</p>;
  if (!ids.length)
    return (
      <div className="empty-agenda">
        <h2>{fr ? 'Rien d’enregistré pour l’instant' : 'Nothing saved yet'}</h2>
        <p>
          {fr
            ? 'Ouvrez une sortie et appuyez sur « Enregistrer ».'
            : 'Open an event and press “Save”.'}
        </p>
        <Link className="button" href={`/${locale}/events`}>
          {fr ? 'Voir les sorties' : 'See the events'}
        </Link>
      </div>
    );
  return (
    <>
      {unavailable && (
        <p role="alert">
          {fr
            ? 'Votre navigateur bloque l’enregistrement : la liste dure le temps de la visite.'
            : 'Your browser blocks storage: the list lasts for this visit only.'}
        </p>
      )}
      <div className="actions">
        <button
          type="button"
          className="button"
          onClick={() => {
            void share();
          }}
        >
          {fr ? 'Copier le lien à partager' : 'Copy a link to share'}
        </button>
        <output aria-live="polite">{message}</output>
      </div>
      {shareUrl && (
        <label className="field share-link">
          <span>{fr ? 'Lien de partage' : 'Share link'}</span>
          <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} />
        </label>
      )}
      {failed && (
        <p role="alert">
          {fr
            ? 'Certaines sorties ne se chargent pas. Rechargez la page.'
            : 'Some events are not loading. Reload the page.'}
        </p>
      )}
      <ul className="saved-list">
        {ids.map((id) => (
          <li key={id}>
            <SavedRow event={events[id]} locale={locale} />
            <button
              type="button"
              className="quiet-button"
              onClick={() => toggleSaved(id)}
              aria-label={`${fr ? 'Retirer' : 'Remove'} ${events[id]?.title ?? id}`}
            >
              {fr ? 'Retirer' : 'Remove'}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
