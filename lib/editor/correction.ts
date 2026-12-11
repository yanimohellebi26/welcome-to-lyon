import { validDate, safeUrl, type EventRecord } from '../events/domain.ts';
import { eventImage } from '../events/images.ts';
import { categoryLabels } from '../design/labels.ts';
/** Validate complete editorial facts; source identity and observation dates stay immutable. */
export function correctedEvent(
  event: EventRecord,
  input: Record<string, unknown>,
  now = new Date(),
): EventRecord {
  const result = {
    ...event,
    title: String(input.title).trim(),
    venue: String(input.venue).trim(),
  };
  if (input.editorialText !== undefined) {
    if (
      !input.editorialText ||
      typeof input.editorialText !== 'object' ||
      Array.isArray(input.editorialText)
    )
      throw new Error('Invalid bilingual text');
    const texts = input.editorialText as Record<string, unknown>;
    const checked: { fr?: string; en?: string } = {};
    for (const locale of ['fr', 'en'] as const) {
      const value = texts[locale];
      if (
        value !== undefined &&
        (typeof value !== 'string' || value.length > 1200)
      )
        throw new Error(
          'Editorial text is limited to 1200 characters per language',
        );
      if (typeof value === 'string' && value.trim())
        checked[locale] = value.trim();
    }
    result.editorialText = checked;
  }
  if (input.imageUrl !== undefined) {
    if (typeof input.imageUrl !== 'string')
      throw new Error('Invalid image reference');
    if (input.imageUrl.trim()) {
      const image = eventImage(
        input.imageUrl,
        event.sourceUrl,
        new URL(event.sourceUrl).hostname,
        now.toISOString(),
      );
      if (!image)
        throw new Error('Use an HTTPS image on the official reference host');
      result.image = image;
    } else if (event.sourceId === 'editorial') result.image = null;
  }
  if (input.facts === undefined) return result; // Compatibility with older title/venue forms.
  if (
    !input.facts ||
    typeof input.facts !== 'object' ||
    Array.isArray(input.facts)
  )
    throw new Error('Invalid event facts');
  const facts = input.facts as Record<string, unknown>;
  const precision = facts.precision;
  const start = facts.start;
  const end = facts.end;
  if (
    !['date', 'datetime'].includes(String(precision)) ||
    !validDate(start) ||
    (end !== null && !validDate(end))
  )
    throw new Error(
      'Use valid dates with an explicit time zone for announced times',
    );
  const dateOnly = precision === 'date';
  if (
    (start.length === 10) !== dateOnly ||
    (typeof end === 'string' && (end.length === 10) !== dateOnly) ||
    (end !== null && Date.parse(String(end)) < Date.parse(start))
  )
    throw new Error('Dates must match the precision and end must follow start');
  if (
    typeof facts.city !== 'string' ||
    !facts.city.trim() ||
    facts.city.length > 120
  )
    throw new Error('Invalid city');
  if (
    !Array.isArray(facts.categories) ||
    !facts.categories.length ||
    facts.categories.length > 8 ||
    facts.categories.some(
      (c) => typeof c !== 'string' || !Object.hasOwn(categoryLabels, c),
    )
  )
    throw new Error('Select valid categories');
  if (!['scheduled', 'cancelled', 'postponed'].includes(String(facts.status)))
    throw new Error('Invalid event status');
  const price = facts.priceCents;
  if (
    price !== null &&
    (typeof price !== 'number' ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      price > 1000000)
  )
    throw new Error('Invalid price');
  const evidenceUrl = safeUrl(facts.evidenceUrl);
  if (
    !evidenceUrl ||
    evidenceUrl.length > 2000 ||
    typeof facts.evidenceNote !== 'string' ||
    facts.evidenceNote.trim().length < 10 ||
    facts.evidenceNote.length > 1000
  )
    throw new Error('Provide an HTTPS reference and a short verification note');
  return {
    ...result,
    start,
    end: end as string | null,
    precision: precision as EventRecord['precision'],
    city: facts.city.trim(),
    categories: [...new Set(facts.categories as string[])],
    status: facts.status as EventRecord['status'],
    priceCents: price as number | null,
    currency: price === null ? null : 'EUR',
    editorialEvidence: {
      url: evidenceUrl,
      note: facts.evidenceNote.trim(),
      checkedAt: now.toISOString(),
    },
  };
}
export const editorialUpdate = `UPDATE events SET title=?,venue=?,city=?,start=?,end=?,precision=?,payload=?,publication=?,manual_locked=?,review_pending=0,edited_by=?,last_changed=?,revision=revision+1 WHERE id=? AND revision=?`;
