'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSaved, toggleSaved } from './saved-store';
import { upcoming, type EventRecord } from '@/lib/events/domain';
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
          ? 'Lien copié. Toute personne qui le reçoit peut consulter cette sélection.'
          : 'Link copied. Anyone receiving it can view this selection.',
      );
    } catch {
      setMessage(fr ? 'Copiez le lien ci-dessous.' : 'Copy the link below.');
    }
  }
  return (
    <>
      <p>
        {fr
          ? 'Retrouvez vos sorties et préparez une sélection à partager.'
          : 'Keep your plans together and prepare a shortlist to share.'}
      </p>
      <p className="small-note">
        {unavailable
          ? fr
            ? 'Le stockage est indisponible.'
            : 'Device storage is unavailable.'
          : fr
            ? 'Favoris stockés sur cet appareil. Aucun compte nécessaire.'
            : 'Saves stay on this device. No account needed.'}
      </p>
      {!ready ? (
        <p>{fr ? 'Chargement…' : 'Loading…'}</p>
      ) : ids.length === 0 ? (
        <div className="empty-agenda">
          <h2>
            {fr
              ? 'Vos prochains souvenirs commencent ici.'
              : 'Your next memories start here.'}
          </h2>
          <p>
            {fr
              ? 'Ouvrez une sortie et sélectionnez Enregistrer.'
              : 'Open an event and choose Save event.'}
          </p>
          <Link className="button" href={`/${locale}/events`}>
            {fr ? 'Explorer les sorties' : 'Explore events'} →
          </Link>
        </div>
      ) : (
        <>
          <div className="actions">
            <button
              className="button"
              onClick={() => {
                void share();
              }}
            >
              {fr ? 'Partager la sélection' : 'Share shortlist'} ↗
            </button>
            <span className="small-note">
              {fr
                ? 'Le lien partage jusqu’à 50 événements publics, sans données personnelles.'
                : 'The link shares up to 50 public events, without personal data.'}
            </span>
          </div>
          <output aria-live="polite">{message}</output>
          {shareUrl && (
            <label className="share-link">
              {fr ? 'Lien de partage' : 'Share link'}
              <input
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
              />
            </label>
          )}
          {failed && (
            <p role="alert">
              {fr
                ? 'Certaines sorties ne peuvent pas être actualisées. Rechargez la page pour réessayer.'
                : 'Some events could not be refreshed. Reload to retry.'}
            </p>
          )}
          <div className="saved-list">
            {ids.map((id) => {
              const event = events[id];
              return (
                <article key={id} className="saved-row">
                  <div>
                    {event ? (
                      <>
                        <Link href={`/${locale}/events/${id}`}>
                          <h2>{event.title}</h2>
                        </Link>
                        <p>
                          {event.venue} ·{' '}
                          {new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
                            dateStyle: 'medium',
                            timeZone: 'Europe/Paris',
                          }).format(new Date(event.start))}
                        </p>
                        <span>
                          {event.status === 'cancelled'
                            ? fr
                              ? 'Annulé'
                              : 'Cancelled'
                            : event.status === 'postponed'
                              ? fr
                                ? 'Reporté'
                                : 'Postponed'
                              : !upcoming(event)
                                ? fr
                                  ? 'Événement passé'
                                  : 'Past event'
                                : ''}
                        </span>
                      </>
                    ) : (
                      <p>
                        {event === null
                          ? fr
                            ? 'Cet événement n’est plus disponible.'
                            : 'This event is no longer available.'
                          : fr
                            ? failed
                              ? 'Événement temporairement indisponible.'
                              : 'Actualisation de l’événement…'
                            : failed
                              ? 'Event temporarily unavailable.'
                              : 'Refreshing event…'}
                      </p>
                    )}
                  </div>
                  <button
                    className="text-link"
                    onClick={() => toggleSaved(id)}
                    aria-label={
                      (fr ? 'Retirer ' : 'Remove ') + (event?.title || id)
                    }
                  >
                    {fr ? 'Retirer' : 'Remove'}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
