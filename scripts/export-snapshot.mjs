// Writes data/snapshot.json, the catalogue of the public read-only site, from the local D1 database.
// Usage: npm run snapshot [-- path/to/database.sqlite]
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { snapshotEvents } from '../demo/snapshot.ts';

const dir = '.wrangler/state/v3/d1/miniflare-D1DatabaseObject';
const file =
  process.argv[2] ??
  join(
    dir,
    readdirSync(dir).find((f) => /^[0-9a-f]{64}\.sqlite$/.test(f)) ?? '',
  );
const db = new DatabaseSync(file, { readOnly: true });
const rows = db
  .prepare(
    `SELECT id, payload FROM events
     WHERE publication = 'published'
       AND id NOT IN (SELECT duplicate_id FROM event_merges WHERE undone_at IS NULL)
     ORDER BY start, id`,
  )
  .all();
const events = snapshotEvents(rows, new Date());
if (events.length < 100)
  throw new Error(`Only ${events.length} events: refusing to write.`);
const collectedAt = events
  .map((e) => e.fetchedAt)
  .sort()
  .at(-1);
mkdirSync('data', { recursive: true });
writeFileSync(
  'data/snapshot.json',
  `${JSON.stringify({ collectedAt, events }, null, 1)}\n`,
);
console.log(`${events.length} upcoming events, collected up to ${collectedAt}`);
