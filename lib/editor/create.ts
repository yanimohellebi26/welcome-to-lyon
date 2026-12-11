import { correctedEvent } from './correction.ts';
import { validEdit } from './policy.ts';
import { isLocal, safeUrl, type EventRecord } from '../events/domain.ts';
export async function newEditorialEvent(
  input: Record<string, unknown>,
  now = new Date(),
): Promise<EventRecord> {
  if (
    !validEdit({
      ...input,
      id: '0'.repeat(24),
      revision: 0,
      action: 'correct',
      publication: 'draft',
    }) ||
    !input.facts
  )
    throw new Error('A title, venue and complete verified facts are required');
  const sourceUrl = safeUrl(input.sourceUrl);
  if (!sourceUrl || sourceUrl.length > 2000)
    throw new Error('An official HTTPS event reference is required');
  const initial: EventRecord = {
    id: '',
    title: '',
    venue: '',
    city: '',
    start: '',
    end: null,
    precision: 'date',
    categories: [],
    priceCents: null,
    currency: null,
    status: 'scheduled',
    sourceId: 'editorial',
    sourceUrl,
    fetchedAt: now.toISOString(),
  };
  const event = correctedEvent(initial, input, now);
  if (!isLocal(event.city) && !event.categories.includes('trips'))
    throw new Error(
      'Choose a Lyon metropolitan city, or explicitly classify a trip',
    );
  if (event.categories.includes('trips')) {
    if (
      typeof input.departureLocation !== 'string' ||
      !/\blyon\b/i.test(input.departureLocation) ||
      input.departureLocation.length > 250
    )
      throw new Error('Trips require a verified departure location in Lyon');
    event.departureLocation = input.departureLocation.trim();
  }
  // Stable identity makes accidental resubmission a conflict instead of a second draft.
  const identity = [
    sourceUrl,
    event.start,
    event.venue.trim().toLowerCase(),
  ].join('|');
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(identity),
  );
  event.id = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 24);
  return event;
}
export const insertEditorialDraft = `INSERT INTO events
(id,source_id,source_url,title,start,end,precision,venue,city,payload,publication,first_collected,last_fetched,last_changed,manual_locked,revision,edited_by)
VALUES (?,?,?,?,?,?,?,?,?,?,'draft',?,?,?,1,0,?)`;
export const insertCreationAudit = `INSERT INTO editorial_audit(event_id,actor,at,before,after)
VALUES(?,?,?,'{}',json_object('payload',json(?),'publication','draft','locked',1))`;
