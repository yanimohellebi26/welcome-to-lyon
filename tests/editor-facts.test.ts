import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { correctedEvent, editorialUpdate } from '../lib/editor/correction.ts';
import type { EventRecord } from '../lib/events/domain.ts';
const event: EventRecord = {
  id: 'a'.repeat(24),
  title: 'Event',
  venue: 'Venue',
  city: 'Lyon',
  start: '2026-10-01',
  end: null,
  precision: 'date',
  priceCents: null,
  currency: null,
  categories: ['student'],
  status: 'scheduled',
  sourceId: 'esn',
  sourceUrl: 'https://www.esnlyon.org/event',
  fetchedAt: '2026-09-19T00:00:00Z',
};
const facts = {
  start: '2026-10-02T20:00:00+02:00',
  end: '2026-10-03T01:00:00+02:00',
  precision: 'datetime',
  city: 'Villeurbanne',
  priceCents: 0,
  status: 'scheduled',
  categories: ['music', 'student'],
  evidenceUrl: event.sourceUrl,
  evidenceNote: 'Date and free entry verified on the organiser page.',
};
const input = { title: 'Corrected event', venue: 'New venue', facts };
void test('editorial facts preserve source identity and distinguish unknown from free', () => {
  const result = correctedEvent(event, {
    ...input,
    id: 'forged',
    sourceUrl: 'https://other.test',
  });
  assert.equal(result.id, event.id);
  assert.equal(result.sourceUrl, event.sourceUrl);
  assert.equal(result.fetchedAt, event.fetchedAt);
  assert.equal(result.priceCents, 0);
  assert.equal(result.currency, 'EUR');
  assert.equal(result.start, facts.start);
  assert.equal(result.editorialEvidence?.url, event.sourceUrl);
  const unknown = correctedEvent(event, {
    ...input,
    facts: { ...facts, priceCents: null },
  });
  assert.equal(unknown.priceCents, null);
  assert.equal(unknown.currency, null);
});
void test('invalid extended facts and unverified corrections are rejected', () => {
  for (const change of [
    { start: '2026-02-30' },
    { start: '2026-10-02T20:00:00' },
    { end: '2026-01-01T01:00:00Z' },
    { precision: 'date' },
    { priceCents: -1 },
    { priceCents: 1.5 },
    { categories: [] },
    { categories: ['invented'] },
    { status: 'unknown' },
    { evidenceUrl: 'javascript:alert(1)' },
    { evidenceNote: '' },
    { city: '' },
  ]) {
    assert.throws(
      () => correctedEvent(event, { ...input, facts: { ...facts, ...change } }),
      JSON.stringify(change),
    );
  }
});
void test('editorial updates synchronize indexed facts, protect revisions and retain audit evidence', () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const name of [
      '0000_normal_ender_wiggin.sql',
      '0001_deep_the_santerians.sql',
    ])
      db.exec(
        readFileSync(new URL(`../drizzle/${name}`, import.meta.url), 'utf8'),
      );
    db.prepare(
      `INSERT INTO events (id,source_id,source_url,title,start,end,precision,venue,city,payload,publication,first_collected,last_fetched,last_changed,source_payload) VALUES (?,?,?,?,?,?,?,?,?,?,'published',?,?,?,?)`,
    ).run(
      event.id,
      event.sourceId,
      event.sourceUrl,
      event.title,
      event.start,
      event.end,
      event.precision,
      event.venue,
      event.city,
      JSON.stringify(event),
      event.fetchedAt,
      event.fetchedAt,
      event.fetchedAt,
      JSON.stringify(event),
    );
    const updated = correctedEvent(event, input);
    const args = [
      updated.title,
      updated.venue,
      updated.city,
      updated.start,
      updated.end,
      updated.precision,
      JSON.stringify(updated),
      'hidden',
      1,
      'editor',
      event.fetchedAt,
      event.id,
      0,
    ] as const;
    assert.equal(db.prepare(editorialUpdate).run(...args).changes, 1);
    const row = db.prepare('SELECT * FROM events').get()!;
    assert.equal(row.start, updated.start);
    assert.equal(row.city, updated.city);
    assert.equal(row.precision, 'datetime');
    assert.equal(row.manual_locked, 1);
    assert.equal(
      JSON.parse(String(row.payload)).editorialEvidence.note,
      facts.evidenceNote,
    );
    assert.equal(db.prepare(editorialUpdate).run(...args).changes, 0);
    assert.equal(
      db.prepare('SELECT COUNT(*) AS n FROM editorial_audit').get()?.n,
      1,
    );
    // Restore all indexed source facts with the same statement and next revision.
    assert.equal(
      db
        .prepare(editorialUpdate)
        .run(
          event.title,
          event.venue,
          event.city,
          event.start,
          event.end,
          event.precision,
          JSON.stringify(event),
          'hidden',
          0,
          'editor',
          event.fetchedAt,
          event.id,
          1,
        ).changes,
      1,
    );
    assert.equal(
      db.prepare('SELECT start FROM events').get()?.start,
      event.start,
    );
    assert.equal(
      db.prepare('SELECT COUNT(*) AS n FROM editorial_audit').get()?.n,
      2,
    );
  } finally {
    db.close();
  }
});
