/** The public site stores nothing, so mistakes are reported on the open repository. */
export function CorrectionReport({
  eventId,
  locale,
}: {
  eventId: string;
  locale: string;
}) {
  const fr = locale === 'fr';
  const title = encodeURIComponent(
    `${fr ? 'Erreur sur la sortie' : 'Mistake in event'} ${eventId}`,
  );
  return (
    <p>
      <a
        href={`https://github.com/yanimohellebi26/welcome-to-lyon/issues/new?title=${title}`}
      >
        {fr
          ? 'Signaler une erreur (compte GitHub nécessaire)'
          : 'Report a mistake (GitHub account needed)'}
      </a>
    </p>
  );
}
