// Prefer an editorial decision, then the first collected identity. Old ESN
// aliases remain readable so saved links survive an address-only change.
const canonicalOrder = `publication!='published' DESC,manual_locked DESC,first_collected,id`;
export const esnOccurrenceQuery = `SELECT id FROM events
WHERE source_id='esn' AND source_url=? AND start=?
ORDER BY ${canonicalOrder} LIMIT 1`;
// Cursor pages prevent older records from hiding newer events after 1,000 rows.
export const eventPageQuery = `SELECT id,start,payload FROM events
WHERE publication='published' AND (?='' OR source_id=?)
AND (source_id!='esn' OR id=(SELECT canonical.id FROM events canonical
 WHERE canonical.source_id='esn' AND canonical.source_url=events.source_url AND canonical.start=events.start
 ORDER BY ${canonicalOrder} LIMIT 1))
AND (start>? OR (start=? AND id>?))
ORDER BY start,id LIMIT 400`;
export const eventByIdQuery = `SELECT payload FROM events WHERE publication='published' AND id=(
 SELECT canonical.id FROM events requested JOIN events canonical
 ON canonical.id=requested.id OR (requested.source_id='esn' AND canonical.source_id='esn'
 AND canonical.source_url=requested.source_url AND canonical.start=requested.start)
 WHERE requested.id=?
 ORDER BY canonical.publication!='published' DESC,canonical.manual_locked DESC,canonical.first_collected,canonical.id LIMIT 1)`;
