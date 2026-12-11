import { esnCalendar } from './esn.ts';
import { lyon2Events, rayonneEvent, periscopeEvent } from './campus.ts';
import { eventImage, pageImage } from './images.ts';
import { parseErasmusPlace, parseErasmusTrip } from './erasmus-place.ts';
import type { Source } from './sources.ts';
import {
  isLocal,
  safeUrl,
  validDate,
  type EventRecord,
  normalizeText,
} from './domain.ts';
// External schema objects are narrowed at each publication boundary below.
// oxlint-disable-next-line typescript/no-explicit-any
type Obj = Record<string, any>;
export function decodeText(s: string) {
  return s
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, n: string) => {
      const cp =
        n[0].toLowerCase() === 'x' ? parseInt(n.slice(1), 16) : Number(n);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : '';
    })
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, '')
    .trim();
}
export function jsonLdEvents(html: string): Obj[] {
  if (/Vercel Security Checkpoint|cf-chl-|Just a moment\.\.\./i.test(html))
    throw new Error('Source access checkpoint; collection blocked');
  const out: Obj[] = [];
  function walk(x: unknown) {
    if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') {
      const object = x as Record<string, unknown>;
      if (
        [object['@type']]
          .flat()
          .some((t) => typeof t === 'string' && t.endsWith('Event'))
      )
        out.push(object);
      for (const [k, v] of Object.entries(x)) if (k !== '@context') walk(v);
    }
  }
  for (const m of html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      walk(JSON.parse(m[1]));
    } catch {
      throw new Error('Malformed structured event data');
    }
  }
  return out;
}
export async function normalizeEvent(
  raw: Obj,
  source: Source,
  now: string,
): Promise<EventRecord[]> {
  const title = typeof raw.name === 'string' ? decodeText(raw.name) : '';
  if (!title || title.length > 300 || !validDate(raw.startDate)) return [];
  if (
    raw.endDate != null &&
    (!validDate(raw.endDate) || raw.endDate < raw.startDate)
  )
    return [];
  const offer = Array.isArray(raw.offers) ? raw.offers[0] : raw.offers;
  const url = safeUrl(raw.url || offer?.url, source.url);
  if (!url || new URL(url).hostname !== new URL(source.url).hostname) return [];
  const result: EventRecord[] = [];
  for (const location of [raw.location].flat()) {
    if (!location || typeof location !== 'object') continue;
    const city = String(location.address?.addressLocality || '').trim();
    const venue = String(location.name || '').trim();
    const trip =
      raw.trip === true && ['esn', 'erasmus-place'].includes(source.id);
    if ((!isLocal(city) && !trip) || !city || !venue) continue;
    // Rayonne publishes one occurrence per detail URL/day. Preserve its existing
    // date-based ID when enriching a previously date-only event with a time.
    const occurrence =
      source.id === 'rayonne' && raw.startDate.length > 10
        ? new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Paris',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).format(new Date(raw.startDate))
        : raw.startDate;
    const identity = [source.id, url, occurrence, venue].join('|');
    const hash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(identity),
    );
    const id = Array.from(new Uint8Array(hash))
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 24);
    const text = normalizeText(title);
    const category = /ldc|football|rugby|retransmission/.test(text)
      ? 'sport'
      : /party|club|dj|crush|sunset|mix/.test(text)
        ? 'nightlife'
        : /quiz|blind|bingo|karaoke/.test(text)
          ? 'social'
          : /jazz|concert|live|band|trio|warm up|session/.test(text)
            ? 'music'
            : 'activities';
    result.push({
      id,
      title,
      start: raw.startDate,
      end: raw.endDate || null,
      precision: raw.startDate.length === 10 ? 'date' : 'datetime',
      venue: decodeText(
        trip && typeof raw.destination === 'string' ? raw.destination : venue,
      ),
      city: decodeText(
        trip && typeof raw.destination === 'string' ? raw.destination : city,
      ),
      ...(trip && typeof raw.departureLocation === 'string'
        ? { departureLocation: decodeText(raw.departureLocation) }
        : {}),
      sourceId: source.id,
      sourceUrl: url,
      categories: trip
        ? ['trips', 'student']
        : source.id === 'shotgun' &&
            /erasmus|student|etudiant|international/.test(text)
          ? ['student', 'nightlife']
          : ['esn', 'erasmus-place', 'erasmus-party'].includes(source.id)
            ? ['student', source.id === 'esn' ? 'social' : 'nightlife']
            : ['crous', 'lyon2-culture'].includes(source.id)
              ? ['student', 'culture']
              : source.id === 'periscope'
                ? ['music', 'culture']
                : [category],
      priceCents: null,
      currency: null,
      status: /EventCancelled/.test(raw.eventStatus || '')
        ? 'cancelled'
        : /EventPostponed/.test(raw.eventStatus || '')
          ? 'postponed'
          : 'scheduled',
      fetchedAt: now,
      ...(/^(?:https?:\/\/schema\.org\/)?EventRescheduled$/.test(
        raw.eventStatus || '',
      )
        ? {
            previousStarts: [
              ...new Set([raw.previousStartDate].flat().filter(validDate)),
            ].slice(0, 20),
          }
        : {}),
      image: eventImage(raw.image, url, source.name, now, source.imageHosts),
    });
  }
  return result;
}
async function fetchOnce(url: string, origin: string, body?: URLSearchParams) {
  const u = new URL(url);
  if (u.origin !== origin || u.protocol !== 'https:')
    throw new Error('Source destination not allowed');
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    body,
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
    headers: {
      'User-Agent': 'WelcomeToLyon/0.1 (public event metadata collector)',
      Accept: 'text/html,application/json',
    },
  });
  if (!res.ok) throw new Error(`Source HTTP ${res.status}`);
  if (Number(res.headers.get('content-length')) > 3_000_000)
    throw new Error('Source document too large');
  const reader = res.body?.getReader();
  if (!reader) throw new Error('Empty response');
  let bytes = 0;
  let html = '';
  const decoder = new TextDecoder();
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.length;
    if (bytes > 3_000_000) {
      await reader.cancel();
      throw new Error('Source document too large');
    }
    html += decoder.decode(part.value, { stream: true });
  }
  return html + decoder.decode();
}
export async function fetchDocument(
  url: string,
  origin: string,
  body?: URLSearchParams,
) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await fetchOnce(url, origin, body);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      const retryable =
        /timeout|abort|fetch failed|network|Source HTTP (5[0-9]{2})/i.test(
          message,
        );
      if (attempt === 1 || !retryable) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw new Error('Source request failed');
}
export async function collectSource(source: Source, now: string) {
  if (!source.enabled) throw new Error('Source disabled');
  if (source.adapter === 'lyon2') {
    const html = await fetchDocument(source.url, new URL(source.url).origin);
    const raw = lyon2Events(html, source.url);
    if (!raw.length)
      throw new Error(
        'No dated campus events with supported locality extracted',
      );
    const events: EventRecord[] = [];
    for (const item of raw)
      events.push(...(await normalizeEvent(item, source, now)));
    return {
      events,
      rawCount: raw.length,
      pages: 1,
      truncated: /pagination|page-suivante/i.test(html),
    };
  }
  if (
    source.adapter === 'jsonld-links' ||
    source.adapter === 'rayonne' ||
    source.adapter === 'periscope'
  ) {
    const html = await fetchDocument(source.url, new URL(source.url).origin);
    const urls = [
      ...new Set(
        [...html.matchAll(/href=["']([^"']+)["']/g)]
          .map((m) => safeUrl(decodeText(m[1]), source.url))
          .filter(
            (u): u is string =>
              !!u &&
              new URL(u).origin === new URL(source.url).origin &&
              new URL(u).pathname.startsWith(source.detailPath ?? '/agenda/') &&
              new URL(u).pathname !== new URL(source.url).pathname,
          ),
      ),
    ];
    if (!urls.length) throw new Error('No event detail links extracted');
    const events: EventRecord[] = [];
    let rawCount = 0;
    const failedDetails: string[] = [];
    const cap = source.maxDetails ?? 40;
    for (const url of urls.slice(0, cap)) {
      try {
        const detail = await fetchDocument(url, new URL(source.url).origin);
        const rayonne =
          source.adapter === 'rayonne'
            ? rayonneEvent(detail, url)
            : source.adapter === 'periscope'
              ? periscopeEvent(detail, url)
              : null;
        const raw = ['rayonne', 'periscope'].includes(source.adapter)
          ? rayonne
            ? [{ ...rayonne, image: pageImage(detail) }]
            : []
          : jsonLdEvents(detail);
        rawCount += raw.length;
        for (const item of raw)
          events.push(...(await normalizeEvent(item, source, now)));
      } catch {
        failedDetails.push(url);
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    if (!events.length)
      throw new Error('No valid local events found on detail pages');
    return {
      events: [...new Map(events.map((e) => [e.id, e])).values()],
      rawCount,
      pages: Math.min(urls.length, cap) + 1,
      truncated: urls.length > cap,
      failedDetails,
    };
  }
  if (source.adapter === 'erasmus-place') {
    const origin = new URL(source.url).origin;
    const xml =
      (await fetchDocument(source.url, origin)) +
      (await fetchDocument(
        new URL('/voyage-sitemap.xml', origin).href,
        origin,
      ));
    const urls = [
      ...new Set(
        [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
          .map((m) => m[1])
          .filter((url) => {
            try {
              const u = new URL(url);
              return (
                u.origin === new URL(source.url).origin &&
                /^\/region\/lyon\/(?:evenements|voyages)\/[^/]+\/$/.test(
                  u.pathname,
                )
              );
            } catch {
              return false;
            }
          }),
      ),
    ];
    if (!urls.length)
      throw new Error('No Lyon event URLs found in public sitemap');
    const events: EventRecord[] = [];
    let rejected = 0;
    for (const url of urls.slice(0, 80)) {
      const html = await fetchDocument(url, new URL(source.url).origin);
      const raw = new URL(url).pathname.includes('/voyages/')
        ? parseErasmusTrip(html, url)
        : parseErasmusPlace(html, url);
      if (raw)
        events.push(
          ...(await normalizeEvent(
            { ...raw, image: pageImage(html) },
            source,
            now,
          )),
        );
      else rejected++;
      await new Promise((r) => setTimeout(r, 400));
    }
    if (!events.length)
      throw new Error('No dated events with a verified Lyon venue extracted');
    return {
      events,
      rawCount: urls.length,
      pages: Math.min(urls.length, 80) + 2,
      truncated: urls.length > 80,
      rejected,
    };
  }
  const all: EventRecord[] = [];
  let page: string | null = source.url;
  let rawCount = 0;
  let explicitEmpty = false;
  const excluded: { url: string | null; reason: string }[] = [];
  let calendarPublicCount = 0;
  let pages = 0;
  const seen = new Set<string>();
  const maxPages = source.maxPages ?? 5;
  while (page && pages < maxPages) {
    if (seen.has(page)) break;
    seen.add(page);
    let text = await fetchDocument(page, new URL(source.url).origin);
    if (source.adapter === 'esn') {
      const id = text.match(/id:\s*(\d+)\s*,\s*pageId:\s*(\d+)/);
      if (!id) throw new Error('ESN calendar configuration missing');
      const end = new Date(now);
      end.setUTCDate(end.getUTCDate() + 365);
      text = await fetchDocument(
        new URL('/page/ressources/agenda-events', source.url).href,
        new URL(source.url).origin,
        new URLSearchParams({
          id: id[1],
          pageId: id[2],
          start: now.slice(0, 10),
          end: end.toISOString().slice(0, 10),
        }),
      );
    }
    let raw: Obj[] = [];
    let next: string | null = null;
    if (source.adapter === 'jsonld') {
      raw = jsonLdEvents(text);
      const links = [...text.matchAll(/href=["']([^"']+)["']/g)].map((m) =>
        safeUrl(m[1], source.url),
      );
      next =
        links.find(
          (x) =>
            x &&
            !seen.has(x) &&
            new RegExp(`/agenda/page/${pages + 2}/$`).test(x),
        ) || null;
    } else if (source.adapter === 'esn') {
      const parsed = esnCalendar(JSON.parse(text), source.url);
      raw = parsed.raw;
      excluded.push(...parsed.excluded);
      calendarPublicCount += parsed.publicCount;
      explicitEmpty = parsed.publicCount === 0;
    } else {
      const body = JSON.parse(text);
      if (!Array.isArray(body.events))
        throw new Error('Invalid calendar API shape');
      if (body.events.length === 0 && body.total === 0) explicitEmpty = true;
      raw = body.events.map((e: Obj) => ({
        name: e.title,
        image: e.image?.sizes?.large?.url ?? e.image?.url,
        url: e.url,
        startDate: e.all_day
          ? String(e.start_date || '').slice(0, 10)
          : e.utc_start_date
            ? String(e.utc_start_date).replace(' ', 'T') + 'Z'
            : null,
        endDate: e.all_day
          ? String(e.end_date || '').slice(0, 10)
          : e.utc_end_date
            ? String(e.utc_end_date).replace(' ', 'T') + 'Z'
            : null,
        location: {
          name: e.venue?.venue,
          address: { addressLocality: e.venue?.city },
        },
        eventStatus: e.event_status,
      }));
      next = safeUrl(body.next_rest_url);
    }
    rawCount += raw.length;
    for (const event of raw) {
      if (source.adapter === 'esn' && typeof event.url === 'string') {
        const eventUrl = safeUrl(event.url, source.url);
        if (
          eventUrl &&
          new URL(eventUrl).origin === new URL(source.url).origin
        ) {
          try {
            event.image = pageImage(
              await fetchDocument(eventUrl, new URL(source.url).origin),
            );
          } catch {
            /* Preserve dated event facts if its image detail is unavailable. */
          }
          await new Promise((r) => setTimeout(r, 400));
        }
      }
      all.push(...(await normalizeEvent(event, source, now)));
    }
    page = next;
    pages++;
    if (page && pages < maxPages) await new Promise((r) => setTimeout(r, 400));
  }
  if (rawCount === 0 && !explicitEmpty && calendarPublicCount === 0)
    throw new Error('No event records extracted; previous records preserved');
  return {
    events: [...new Map(all.map((e) => [e.id, e])).values()],
    rawCount: source.adapter === 'esn' ? calendarPublicCount : rawCount,
    excluded,
    pages,
    truncated: page !== null,
    empty: explicitEmpty && rawCount === 0,
  };
}
