// Prefer an editorial decision, then the first collected identity. Old ESN
// aliases remain readable so saved links survive an address-only change.
const canonicalOrder = `publication!='published' DESC,manual_locked DESC,first_collected,id`;
export const esnOccurrenceQuery = `SELECT id FROM events
WHERE source_id='esn' AND source_url=? AND start=?
ORDER BY ${canonicalOrder} LIMIT 1`;
// Rows shown in their own right: neither an ESN alias nor a merged duplicate.
export const listedEvent = `(source_id!='esn' OR id=(SELECT canonical.id FROM events canonical
 WHERE canonical.source_id='esn' AND canonical.source_url=events.source_url AND canonical.start=events.start
 ORDER BY ${canonicalOrder} LIMIT 1))
AND NOT EXISTS (SELECT 1 FROM event_merges WHERE duplicate_id=events.id AND undone_at IS NULL)`;
// Cursor pages prevent older records from hiding newer events after 1,000 rows.
// The source filter also finds a kept event through its merged duplicates.
export const eventPageQuery = `SELECT id,start,payload FROM events
WHERE publication='published' AND (?='' OR ? IN (SELECT events.source_id UNION ALL
 SELECT duplicate.source_id FROM event_merges JOIN events duplicate ON duplicate.id=event_merges.duplicate_id
 WHERE event_merges.canonical_id=events.id AND undone_at IS NULL))
AND ${listedEvent}
AND (start>? OR (start=? AND id>?))
ORDER BY start,id LIMIT 400`;
const occurrenceOf = (
  id: string,
) => `SELECT canonical.id FROM events requested JOIN events canonical
 ON canonical.id=requested.id OR (requested.source_id='esn' AND canonical.source_id='esn'
 AND canonical.source_url=requested.source_url AND canonical.start=requested.start)
 WHERE requested.id=${id}
 ORDER BY canonical.publication!='published' DESC,canonical.manual_locked DESC,canonical.first_collected,canonical.id LIMIT 1`;
// Resolve ESN aliases, then an active merge, then aliases of the kept event.
// mergedInto is set only when an editorial merge answers for the requested ID.
export const eventByIdQuery = `WITH occurrence(id) AS (${occurrenceOf('?')}),
merged(id) AS (SELECT canonical_id FROM event_merges
 WHERE duplicate_id=(SELECT id FROM occurrence) AND undone_at IS NULL),
target(id) AS (${occurrenceOf('COALESCE((SELECT id FROM merged),(SELECT id FROM occurrence))')})
SELECT payload,CASE WHEN EXISTS (SELECT 1 FROM merged) THEN id END AS mergedInto
FROM events WHERE publication='published' AND id=(SELECT id FROM target)`;
