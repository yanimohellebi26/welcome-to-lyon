// Source snapshots remain separate from editorial facts. Every refresh advances
// the revision so a form opened before a collection cannot overwrite new data.
export const eventUpsert = `INSERT INTO events
(id,source_id,source_url,title,start,end,precision,venue,city,payload,publication,first_collected,last_fetched,last_changed,source_payload)
VALUES (?,?,?,?,?,?,?,?,?,?,'published',?,?,?,?)
ON CONFLICT(id) DO UPDATE SET
 start=CASE WHEN events.manual_locked=1 THEN events.start ELSE excluded.start END,
 precision=CASE WHEN events.manual_locked=1 THEN events.precision ELSE excluded.precision END,
 venue=CASE WHEN events.manual_locked=1 THEN events.venue ELSE excluded.venue END,
 city=CASE WHEN events.manual_locked=1 THEN events.city ELSE excluded.city END,
 title=CASE WHEN events.manual_locked=1 THEN events.title ELSE excluded.title END,
 end=CASE WHEN events.manual_locked=1 THEN events.end ELSE excluded.end END,
 payload=CASE WHEN events.manual_locked=1 THEN events.payload ELSE excluded.payload END,
 review_pending=CASE WHEN events.manual_locked=1 AND json_remove(COALESCE(events.source_payload,events.payload),'$.fetchedAt','$.image.fetchedAt') != json_remove(excluded.payload,'$.fetchedAt','$.image.fetchedAt') THEN 1 ELSE events.review_pending END,
 source_payload=excluded.payload,
 last_fetched=excluded.last_fetched,
 last_changed=CASE WHEN events.manual_locked=0 AND json_remove(events.payload,'$.fetchedAt','$.image.fetchedAt') != json_remove(excluded.payload,'$.fetchedAt','$.image.fetchedAt') THEN excluded.last_changed ELSE events.last_changed END,
 revision=events.revision+1`;
