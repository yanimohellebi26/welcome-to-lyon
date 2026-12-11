import { jsonLdEvents, normalizeEvent } from './collector.ts';
import { safeUrl, validDate } from './domain.ts';
import type { Source } from './sources.ts';
export function shotgunLinks(html: string, page: string) {
  if (/Vercel Security Checkpoint|cf-chl-|Just a moment\.\.\./i.test(html))
    throw new Error('Shotgun browser checkpoint; stopped');
  const links = [...html.matchAll(/href=["']([^"']+)["']/g)]
    .map((m) => safeUrl(m[1].replace(/&amp;/g, '&'), page))
    .filter(
      (u): u is string => !!u && new URL(u).origin === 'https://shotgun.live',
    );
  return {
    events: [
      ...new Set(
        links.filter((u) => /^\/fr\/events\/[^/]+$/.test(new URL(u).pathname)),
      ),
    ],
    next:
      links.find(
        (u) =>
          new URL(u).pathname === '/fr/cities/lyon' &&
          new URL(u).searchParams.has('page'),
      ) ?? null,
  };
}
export function shotgunFacts(html: string, url: string) {
  return jsonLdEvents(html)
    .filter((e) => e.url === url)
    .map((e) => ({
      name: e.name,
      url: e.url,
      image: e.image,
      startDate: e.startDate,
      endDate: e.endDate,
      eventStatus: e.eventStatus,
      previousStartDate: e.previousStartDate,
      location: e.location,
    }));
}
export async function normalizeShotgunBatch(
  body: unknown,
  source: Source,
  now: string,
) {
  if (!body || typeof body !== 'object')
    throw new Error('Invalid browser batch');
  const b = body as Record<string, unknown>;
  if (
    !Array.isArray(b.events) ||
    b.events.length > 600 ||
    b.events.length === 0 ||
    !Number.isInteger(b.pages) ||
    Number(b.pages) < 1 ||
    Number(b.pages) > 650 ||
    typeof b.truncated !== 'boolean' ||
    !Array.isArray(b.failedDetails) ||
    b.failedDetails.length > 600
  )
    throw new Error('Invalid browser batch');
  const events = [];
  const excluded = [];
  for (const e of b.events) {
    if (!e || typeof e !== 'object') throw new Error('Invalid event');
    const observedAt = e.observedAt === undefined ? now : e.observedAt;
    if (
      !validDate(observedAt) ||
      observedAt.length <= 10 ||
      Date.parse(observedAt) > Date.parse(now)
    )
      throw new Error('Invalid observation timestamp');
    const normalized = await normalizeEvent(e, source, observedAt);
    if (!normalized.length)
      excluded.push({
        url: safeUrl(e.url, source.url),
        reason: 'invalid-date-or-nonlocal-venue',
      });
    events.push(...normalized);
  }
  if (!events.length) throw new Error('No valid local Shotgun events');
  return {
    events: [...new Map(events.map((e) => [e.id, e])).values()],
    rawCount: b.events.length,
    pages: Number(b.pages),
    truncated: b.truncated,
    excluded,
    failedDetails: b.failedDetails.filter(
      (u): u is string =>
        typeof u === 'string' &&
        u.startsWith('https://shotgun.live/fr/events/'),
    ),
  };
}

export function validateShotgunDocument(html: string, url: string) {
  if (/chrome-error:\/\/|id="main-frame-error"|DNS_PROBE_FINISHED_/i.test(html))
    throw new Error('Browser network error');
  if (/\/fr\/events\//.test(new URL(url).pathname)) {
    if (!shotgunFacts(html, url).length)
      throw new Error('Shotgun detail has no event facts');
  } else if (!shotgunLinks(html, url).events.length) {
    throw new Error('Shotgun listing has no event links');
  }
}
