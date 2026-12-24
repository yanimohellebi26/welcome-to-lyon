export const categoryLabels: Record<string, [string, string]> = {
  trips: ['Trips & excursions', 'Voyages / Excursions'],
  nightlife: ['Nightlife', 'Soirées'],
  music: ['Music', 'Musique'],
  social: ['Meet people', 'Rencontres'],
  languages: ['Languages', 'Langues'],
  student: ['Student life', 'Vie étudiante'],
  sport: ['Sport', 'Sport'],
  culture: ['Culture', 'Culture'],
  activities: ['Activities', 'Activités'],
};
export function categoryLabel(category: string, locale: string) {
  return categoryLabels[category]?.[locale === 'fr' ? 1 : 0] ?? category;
}
export function eventTime(start: string, precision: string, locale: string) {
  return precision === 'date'
    ? locale === 'fr'
      ? 'Horaire non annoncé'
      : 'Time not announced'
    : new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
        timeZone: 'Europe/Paris',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(start));
}
