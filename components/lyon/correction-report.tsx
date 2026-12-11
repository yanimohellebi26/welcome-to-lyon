'use client';
import { useState } from 'react';
export function CorrectionReport({
  eventId,
  locale,
}: {
  eventId: string;
  locale: string;
}) {
  const fr = locale === 'fr';
  const t = (en: string, french: string) => (fr ? french : en);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState('');
  return (
    <details className="correction-report">
      <summary>
        {t(
          'Report incorrect information',
          'Signaler une information incorrecte',
        )}
      </summary>
      <p>
        {t(
          'Reports go to our editors. Please include the correct information and an official source if available. Do not include personal or sensitive information.',
          'Les signalements sont transmis à notre équipe éditoriale. Indiquez les informations correctes et une source officielle si possible. N’incluez aucune donnée personnelle ou sensible.',
        )}
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setMessage('');
          const form = new FormData(event.currentTarget);
          try {
            const response = await fetch('/api/reports', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                eventId,
                reason: form.get('reason'),
                details: form.get('details'),
              }),
            });
            if (!response.ok) {
              setMessage(
                response.status === 409
                  ? t(
                      'This event is unavailable, this issue is already reported, or its daily report limit has been reached.',
                      'Cet événement est indisponible, ce problème a déjà été signalé ou la limite quotidienne est atteinte.',
                    )
                  : t(
                      'Could not send. Please try again.',
                      'Envoi impossible. Veuillez réessayer.',
                    ),
              );
              return;
            }
            setSent(true);
            setMessage(
              t(
                'Thank you. Your report is awaiting review; the event has not been changed yet.',
                'Merci. Votre signalement est en attente de vérification ; l’événement n’a pas encore été modifié.',
              ),
            );
          } catch {
            setMessage(
              t(
                'Connection failed. Your report was not confirmed. Please try again.',
                'Connexion interrompue. Votre signalement n’a pas été confirmé. Veuillez réessayer.',
              ),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {t('What is incorrect?', 'Quelle information est incorrecte ?')}
          <select name="reason" disabled={sent}>
            <option value="date">{t('Date or time', 'Date ou horaire')}</option>
            <option value="venue">{t('Venue', 'Lieu')}</option>
            <option value="price">
              {t('Price or admission', 'Tarif ou conditions d’entrée')}
            </option>
            <option value="cancelled">
              {t('Cancelled event', 'Événement annulé')}
            </option>
            <option value="other">
              {t('Other information', 'Autre information')}
            </option>
          </select>
        </label>
        <label>
          {t(
            'Details (10–1,500 characters)',
            'Précisions (10 à 1 500 caractères)',
          )}
          <textarea
            name="details"
            required
            minLength={10}
            maxLength={1500}
            rows={4}
            disabled={sent}
          />
        </label>
        <button className="button" type="submit" disabled={busy || sent}>
          {busy
            ? t('Sending…', 'Envoi…')
            : t('Send report', 'Envoyer le signalement')}
        </button>
        <output>{message}</output>
      </form>
    </details>
  );
}
