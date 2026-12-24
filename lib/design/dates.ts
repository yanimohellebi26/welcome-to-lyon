/** A calendar day (YYYY-MM-DD) or an instant, in Lyon time. */
export function formatDate(
  value: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    ...options,
    timeZone: 'Europe/Paris',
  }).format(new Date(value.length === 10 ? `${value}T12:00:00Z` : value));
}
export const longDay = (day: string, locale: string) =>
  formatDate(day, locale, { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = (day: string, locale: string) =>
  formatDate(day, locale, { day: 'numeric', month: 'long' });
