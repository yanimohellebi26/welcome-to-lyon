import snapshot from '../data/snapshot.json';

/** The public site stores nothing, so it states its date instead of taking reports. */
export function CorrectionReport({ locale }: { locale: string }) {
  const fr = locale === 'fr';
  const date = new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'Europe/Paris',
  }).format(new Date(snapshot.collectedAt));
  return (
    <p className="small-note">
      {fr
        ? `Agenda relevé le ${date}. Vérifiez la date et le lieu sur la page de l’organisateur avant de vous déplacer.`
        : `Listings collected on ${date}. Check the date and venue on the organiser’s page before you go.`}
    </p>
  );
}
