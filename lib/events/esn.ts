import { plainText } from './campus.ts';
import { safeUrl, normalizeText } from './domain.ts';

type CalendarEntry = Record<string, unknown>;
// A named meeting place is resolved only from this explicit, verified reference.
// https://mairie1.lyon.fr/lieu/contemporaine-19eme-20eme/place-des-terreaux
function cityFor(address: string) {
  if (/\b69100\s+Villeurbanne\b/i.test(address)) return 'Villeurbanne';
  if (/\b6900[1-9]\s+Lyon\b/i.test(address)) return 'Lyon';
  if (/^Place des Terreaux(?:\s*[,.(]|$)/i.test(address)) return 'Lyon';
  return '';
}
export function esnCalendar(body: unknown, base: string) {
  if (!Array.isArray(body)) throw new Error('Invalid ESN calendar shape');
  const raw = [];
  const excluded: { url: string | null; reason: string }[] = [];
  let privateCount = 0;
  for (const value of body) {
    if (!value || typeof value !== 'object') continue;
    const e = value as CalendarEntry;
    if (e.privacy !== 0) {
      privateCount++;
      continue;
    }
    const url = safeUrl(e.dealUrl, base);
    if (!url || new URL(url).origin !== new URL(base).origin) {
      excluded.push({ url: null, reason: 'invalid-source-url' });
      continue;
    }
    // Extract only the explicit location line, never volunteer contact details
    // or a passing city mention elsewhere in the prose.
    const structured = typeof e.address === 'string' ? e.address.trim() : '';
    const description = typeof e.description === 'string' ? e.description : '';
    const locationLine =
      description
        .replace(/<br\s*\/?\s*>|<\/p>/gi, '\n')
        .split('\n')
        .map((line) => plainText(line))
        .find((line) => /^📍\s*\S/.test(line))
        ?.replace(/^📍\s*/, '') ?? '';
    const address = structured || locationLine;
    const trip =
      /cosmotrip|\btrips?\b|voyage|excursion|week[ -]?end\s+(?:a|au|en|to)\b/.test(
        normalizeText(typeof e.title === 'string' ? e.title : ''),
      );
    const city =
      cityFor(address) ||
      (trip &&
      address &&
      !/\bTBA\b|\bTBC\b|à confirmer|à préciser|\.\.\./i.test(address)
        ? address.split(',').at(-1)!.trim()
        : '');
    if (!city) {
      excluded.push({
        url,
        reason: /Chamb[eé]ry|Lac du Bourget/i.test(address)
          ? 'outside-lyon-area'
          : 'unverified-location',
      });
      continue;
    }
    raw.push({
      name: e.title,
      url,
      trip,
      startDate:
        e.allDay && typeof e.start === 'string'
          ? e.start.slice(0, 10)
          : e.start,
      endDate: e.allDay ? null : e.end,
      location: { name: address, address: { addressLocality: city } },
    });
  }
  return {
    raw,
    excluded,
    privateCount,
    publicCount: body.length - privateCount,
  };
}
