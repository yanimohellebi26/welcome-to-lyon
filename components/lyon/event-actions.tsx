'use client';
import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useSaved, toggleSaved } from './saved-store';
export function EventActions({
  id,
  locale,
  day,
}: {
  id: string;
  locale: string;
  /** The session to put in the calendar. */
  day: string;
}) {
  const { ids, ready, unavailable } = useSaved();
  const [full, setFull] = useState(false);
  const fr = locale === 'fr';
  const saved = ids.includes(id);
  return (
    <div className="event-actions">
      <button
        type="button"
        className="button secondary save-button"
        disabled={!ready}
        aria-pressed={saved}
        onClick={() => setFull(!toggleSaved(id))}
      >
        <Bookmark
          size={18}
          aria-hidden="true"
          fill={saved ? 'currentColor' : 'none'}
        />
        {saved ? (fr ? 'Enregistré' : 'Saved') : fr ? 'Enregistrer' : 'Save'}
      </button>
      <a
        className="button secondary"
        href={`/api/events/${id}/calendar${day ? `?day=${day}` : ''}`}
      >
        {fr ? 'Ajouter à l’agenda' : 'Add to calendar'}
      </a>
      {(full || unavailable) && (
        <p className="small-note" role="alert">
          {full
            ? fr
              ? 'Vous avez déjà 100 sorties enregistrées.'
              : 'You already have 100 saved events.'
            : fr
              ? 'Votre navigateur bloque l’enregistrement : la liste dure le temps de la visite.'
              : 'Your browser blocks storage: the list lasts for this visit only.'}
        </p>
      )}
    </div>
  );
}
