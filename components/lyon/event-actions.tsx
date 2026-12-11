'use client';
import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';
import { useSaved, toggleSaved } from './saved-store';
export function EventActions({ id, locale }: { id: string; locale: string }) {
  const { ids, ready, unavailable } = useSaved();
  const [message, setMessage] = useState('');
  const fr = locale === 'fr';
  const saved = ids.includes(id);
  return (
    <div className="event-actions">
      <div className="actions">
        <button
          className="button save-button"
          disabled={!ready}
          aria-pressed={saved}
          onClick={() =>
            setMessage(
              toggleSaved(id)
                ? saved
                  ? fr
                    ? 'Retiré des favoris'
                    : 'Removed from saved'
                  : fr
                    ? 'Événement enregistré'
                    : 'Event saved'
                : fr
                  ? 'La limite est de 100 événements.'
                  : 'You can save up to 100 events.',
            )
          }
        >
          <Bookmark size={18} aria-hidden="true" />
          {saved
            ? fr
              ? 'Enregistré ✓'
              : 'Saved ✓'
            : fr
              ? 'Enregistrer'
              : 'Save event'}
        </button>
        <a className="text-link" href={`/api/events/${id}/calendar`}>
          {fr ? 'Ajouter au calendrier' : 'Add to calendar'} ↓
        </a>
        <Link className="text-link" href={`/${locale}/saved`}>
          {fr ? 'Mes favoris' : 'My saved events'} →
        </Link>
      </div>
      <p className="small-note">
        {unavailable
          ? fr
            ? 'Stockage indisponible : favoris conservés pour cette visite uniquement.'
            : 'Storage unavailable: saves last only for this visit.'
          : fr
            ? 'Favoris enregistrés sur cet appareil uniquement, sans compte.'
            : 'Saved on this device only, without an account.'}
      </p>
      <output aria-live="polite">{message}</output>
    </div>
  );
}
