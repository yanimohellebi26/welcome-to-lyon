import { parisInstant } from './erasmus-place.ts';
import { safeUrl, validDate } from './domain.ts';
const months = [
  'janvier',
  'fevrier',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'aout',
  'septembre',
  'octobre',
  'novembre',
  'decembre',
];
export function plainText(s: string) {
  return s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;|&#038;/g, '&')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}
export function frenchDate(s: string): string | null {
  const m = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .match(/\b(\d{1,2})\s+(\w+)\s+(\d{4})\b/);
  if (!m) return null;
  const month = months.indexOf(m[2].toLowerCase()) + 1;
  const value = `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return month && validDate(value) ? value : null;
}
export function frenchDateRange(
  text: string,
): { start: string; end: string | null } | null {
  if (/^le /i.test(text)) {
    const start = frenchDate(text);
    return start ? { start, end: null } : null;
  }
  const m = text.match(
    /^du (\d{1,2})(?: (\p{L}+))?(?: (\d{4}))? au (\d{1,2}) (\p{L}+) (\d{4})$/u,
  );
  if (!m) return null;
  const start = frenchDate(`${m[1]} ${m[2] ?? m[5]} ${m[3] ?? m[6]}`);
  const end = frenchDate(`${m[4]} ${m[5]} ${m[6]}`);
  return start && end && start <= end ? { start, end } : null;
}
export function lyon2Events(html: string, base: string) {
  const out = [];
  for (const m of html.matchAll(
    /<li\b[^>]*class="actualites__item"[^>]*>([\s\S]*?)<\/li>/g,
  )) {
    const block = m[1];
    const dates = plainText(
      block.match(
        /class="media-actualite__dates"[^>]*>([\s\S]*?)<\/div>/,
      )?.[1] ?? '',
    );
    const range = frenchDateRange(dates);
    if (!range) continue;
    const start = range.start;
    const title = block.match(
      /<a[^>]*class="media-actualite__titre[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/,
    );
    const venue = plainText(
      block.match(
        /class="media-actualite__lieu"[^>]*>([\s\S]*?)<\/div>/,
      )?.[1] ?? '',
    );
    if (
      /\bPDA\b|Porte des Alpes/i.test(venue) &&
      /Berges du Rh[oô]ne|\bBDR\b/i.test(venue)
    )
      continue;
    const city = /\bPDA\b|Porte des Alpes/i.test(venue)
      ? 'Bron'
      : /Berges du Rh[oô]ne|\bBDR\b|Lyon\s*[1-9]/i.test(venue)
        ? 'Lyon'
        : '';
    const url = safeUrl(title?.[1], base);
    if (!title || !start || !city || !url) continue;
    const image = block.match(/background-image:\s*url\(([^)]+)\)/)?.[1];
    out.push({
      name: plainText(title[2]),
      url,
      startDate: start,
      endDate: range.end,
      image,
      location: { name: venue, address: { addressLocality: city } },
    });
  }
  return out;
}

export function rayonneEvent(html: string, url: string) {
  const title = plainText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const when = html.match(
    /class="event-quand"[^>]*>([\s\S]*?)<div class="event-horaires"[^>]*>([\s\S]*?)<\/div>/,
  );
  const where = html.match(
    /class="event-lieu"[^>]*>([\s\S]*?)<div class="event-modalite"/,
  );
  if (!title || !when || !where) return null;
  const dateText = plainText(when[1]);
  // Only a single explicitly dated occurrence; no inference for ranges.
  if (/\bdu\b|\bau\b/.test(dateText)) return null;
  const day = frenchDate(dateText);
  const location = plainText(where[1]);
  const city = /69100\s+Villeurbanne/i.test(location)
    ? 'Villeurbanne'
    : /6900[1-9]\s+Lyon/i.test(location)
      ? 'Lyon'
      : '';
  const venue = plainText(
    where[1].match(/<a\b[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '',
  );
  if (!day || !city || !venue) return null;
  const time = plainText(when[2]).match(
    /(?:à partir de\s+)?(\d{1,2})h(\d{2})?\b/,
  );
  const start = time
    ? parisInstant(day, `${time[1].padStart(2, '0')}:${time[2] ?? '00'}`)
    : null;
  return {
    name: title,
    url,
    startDate: start ?? day,
    location: { name: venue, address: { addressLocality: city } },
  };
}

export function periscopeEvent(html: string, url: string) {
  const card = html.match(
    /class="concertcard"[^>]*>([\s\S]*?)class="clear"/i,
  )?.[1];
  if (!card) return null;
  const name = plainText(card.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '');
  const day = frenchDate(
    plainText(card.match(/class="cctd"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ''),
  );
  const clock = plainText(
    card.match(/class="ccth"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '',
  ).match(/^(\d{1,2})h(\d{2})?$/);
  const where = card.match(
    /<a href="https:\/\/www\.periscope-lyon\.com\/le-periscope\/"[^>]*>([\s\S]*?)<\/a>/,
  )?.[1];
  const venue = plainText(where ?? '');
  if (!name || !day || !/^(Grande Scène|Le Péri)$/.test(venue)) return null;
  return {
    name,
    url,
    startDate: clock
      ? (parisInstant(
          day,
          `${clock[1].padStart(2, '0')}:${clock[2] ?? '00'}`,
        ) ?? day)
      : day,
    location: {
      name: `Le Périscope · ${venue}`,
      address: { addressLocality: 'Lyon' },
    },
    eventStatus: /annul[ée]/i.test(plainText(card))
      ? 'EventCancelled'
      : undefined,
  };
}
