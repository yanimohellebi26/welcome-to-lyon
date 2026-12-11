import { safeUrl } from './domain.ts';
export type EventImage = {
  url: string;
  sourcePage: string;
  publisher: string;
  fetchedAt: string;
  rights: 'publisher-reference';
};
// Only explicit event images on the publisher's origin or registered media CDN.
// No proxy fetch, arbitrary host, stock fallback, or implied copyright licence.
export function eventImage(
  raw: unknown,
  sourcePage: string,
  publisher: string,
  fetchedAt: string,
  hosts: string[] = [],
): EventImage | null {
  const values = Array.isArray(raw) ? raw : [raw];
  for (const value of values) {
    const candidate =
      value && typeof value === 'object'
        ? ((value as Record<string, unknown>).url ??
          (value as Record<string, unknown>).contentUrl)
        : value;
    const url = safeUrl(candidate, sourcePage);
    if (!url) continue;
    const host = new URL(url).hostname;
    if (host !== new URL(sourcePage).hostname && !hosts.includes(host))
      continue;
    if (/\.(svg|html?)(?:$|[?#])/i.test(url)) continue;
    return {
      url,
      sourcePage,
      publisher,
      fetchedAt,
      rights: 'publisher-reference',
    };
  }
  return null;
}
export function pageImage(html: string): string | null {
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = Object.fromEntries(
      [...tag[0].matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map((m) => [
        m[1].toLowerCase(),
        m[2],
      ]),
    );
    if (attrs.property === 'og:image' || attrs.name === 'twitter:image')
      return attrs.content?.replace(/&amp;/g, '&') ?? null;
  }
  return null;
}
