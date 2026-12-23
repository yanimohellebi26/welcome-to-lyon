import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import {
  duplicateGroups,
  duplicateScanQuery,
  type DuplicateRecord,
} from '../lib/editor/duplicates.ts';
const now = new Date('2026-09-21T12:00:00Z');
const event: DuplicateRecord = {
  id: 'a',
  title: 'ZÉLIE + Guests',
  venue: 'La Rayonne',
  city: 'Villeurbanne',
  start: '2026-10-01',
  end: null,
  precision: 'date',
  sourceId: 'rayonne',
  sourceUrl: 'https://example.org/a',
  priceCents: null,
  currency: null,
  status: 'scheduled',
  fetchedAt: now.toISOString(),
  revision: 0,
};
const other: DuplicateRecord = {
  ...event,
  id: 'b',
  title: 'zelie - guests',
  sourceId: 'shotgun',
  sourceUrl: 'https://example.org/b',
  priceCents: 0,
  currency: 'EUR',
};
void test('cross-source suggestions normalize accents and punctuation without discarding source facts', () => {
  const groups = duplicateGroups([event, other], now);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].timing, 'time-unconfirmed');
  assert.deepEqual(
    groups[0].events.map((e) => e.priceCents),
    [null, 0],
  );
  assert.equal(groups[0].events[0].title, event.title);
});
void test('different venues, cities, days, titles and same-source records do not group', () => {
  for (const changed of [
    { venue: 'Elsewhere' },
    { city: 'Lyon' },
    { start: '2026-10-02' },
    { title: 'Zelie 2' },
    { sourceId: event.sourceId },
  ]) {
    assert.equal(
      duplicateGroups([event, { ...other, ...changed }], now).length,
      0,
    );
  }
  assert.equal(
    duplicateGroups([event, { ...other, venue: '' }], now).length,
    0,
  );
  assert.equal(
    duplicateGroups([event, { ...other, start: '2025-10-01' }], now).length,
    0,
  );
});
void test('Paris dates handle midnight; exact instants and conflicting times are distinguished', () => {
  const a = {
    ...event,
    start: '2026-09-30T22:30:00Z',
    precision: 'datetime' as const,
  };
  const b = {
    ...other,
    start: '2026-10-01T00:30:00+02:00',
    precision: 'datetime' as const,
  };
  assert.equal(duplicateGroups([a, b], now)[0].timing, 'same-instant');
  assert.equal(
    duplicateGroups([a, { ...b, start: '2026-10-01T01:30:00+02:00' }], now)[0]
      .timing,
    'different-times',
  );
  assert.equal(duplicateGroups([a, other], now)[0].day, '2026-10-01');
});
void test('multiple rows produce one stable group; cancelled facts remain visible for verification', () => {
  const c = {
    ...other,
    id: 'c',
    sourceId: 'third',
    status: 'cancelled' as const,
  };
  const result = duplicateGroups([other, c, event, event], now);
  assert.equal(result.length, 1);
  assert.equal(result[0].events.length, 3);
  assert.deepEqual(result, duplicateGroups([event, other, c], now));
});
void test('database scan excludes private and expired records but retains ongoing ranges', () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const file of readdirSync('drizzle')
      .filter((name) => name.endsWith('.sql'))
      .sort())
      db.exec(readFileSync(`drizzle/${file}`, 'utf8'));
    const put = (
      id: string,
      publication: string,
      start: string,
      end: string | null,
    ) =>
      db
        .prepare(
          'INSERT INTO events (id,source_id,source_url,title,start,end,precision,venue,city,payload,publication,first_collected,last_fetched,last_changed) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        )
        .run(
          id,
          event.sourceId,
          event.sourceUrl,
          event.title,
          start,
          end,
          event.precision,
          event.venue,
          event.city,
          JSON.stringify({ ...event, start, end }),
          publication,
          event.fetchedAt,
          event.fetchedAt,
          event.fetchedAt,
        );
    put('live', 'published', event.start, null);
    put('draft', 'draft', event.start, null);
    put('hidden', 'hidden', event.start, null);
    put('past', 'published', '2025-01-01', null);
    put('ongoing', 'published', '2026-09-01', '2026-10-01');
    const rows = db.prepare(duplicateScanQuery).all('2026-09-20');
    assert.deepEqual(
      rows.map((r) => r.id),
      ['ongoing', 'live'],
    );
    assert.equal(rows[0].priceCents, null);
    assert.equal(rows[0].sourceId, event.sourceId);
  } finally {
    db.close();
  }
});
