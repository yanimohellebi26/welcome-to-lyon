import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import {
  reconcileOccurrences,
  sourceOccurrencesQuery,
} from '../lib/events/reconcile.ts';
import type { StoredOccurrence } from '../lib/events/reconcile.ts';
import type { EventRecord } from '../lib/events/domain.ts';
import { normalizeEvent } from '../lib/events/collector.ts';
import { shotgunFacts } from '../lib/events/shotgun.ts';
import { eventUpsert } from '../lib/events/upsert.ts';
import { sources } from '../lib/events/sources.ts';
const original: EventRecord = {
  id: 'a'.repeat(24),
  title: 'Concert',
  venue: 'Venue',
  city: 'Lyon',
  start: '2026-10-01',
  end: null,
  precision: 'date',
  priceCents: null,
  currency: null,
  categories: ['music'],
  status: 'scheduled',
  sourceId: 'shotgun',
  sourceUrl: 'https://shotgun.live/fr/events/concert',
  fetchedAt: '2026-09-20T00:00:00Z',
};
const moved: EventRecord = {
  ...original,
  id: 'b'.repeat(24),
  start: '2026-10-08',
  previousStarts: [original.start],
  fetchedAt: '2026-09-21T00:00:00Z',
};
const row = (event: EventRecord): StoredOccurrence => ({
  id: event.id,
  source_payload: JSON.stringify(event),
  payload: JSON.stringify(event),
});
void test('explicit rescheduling preserves identity on rerun even after previous date disappears', () => {
  const first = reconcileOccurrences([moved], [row(original)]);
  assert.equal(first.events[0].id, original.id);
  assert.equal(first.reused, 1);
  assert.equal(first.events[0].start, moved.start);
  const repeat = reconcileOccurrences(
    [{ ...moved, previousStarts: undefined }],
    [row(first.events[0])],
  );
  assert.equal(repeat.events[0].id, original.id);
  assert.deepEqual(repeat.issues, []);
  assert.equal(
    reconcileOccurrences([original], [row(first.events[0])]).events.length,
    0,
  );
});
void test('recurring dates, other venues and sources are not inferred to be reschedules', () => {
  for (const event of [
    { ...moved, previousStarts: undefined },
    { ...moved, venue: 'Another venue' },
    { ...moved, sourceId: 'esn' },
  ])
    assert.equal(
      reconcileOccurrences([event], [row(original)]).events[0].id,
      moved.id,
    );
});
void test('ambiguous old identities, conflicting batches and preexisting new copies are withheld', () => {
  const duplicate = { ...original, id: 'c'.repeat(24) };
  assert.equal(
    reconcileOccurrences([moved], [row(original), row(duplicate)]).events
      .length,
    0,
  );
  assert.equal(
    reconcileOccurrences([moved], [row(original), row(moved)]).events.length,
    0,
  );
  const both = reconcileOccurrences([original, moved], [row(original)]);
  assert.equal(both.events.length, 0);
  assert.equal(both.issues.length, 2);
  assert.equal(
    reconcileOccurrences(
      [moved, { ...moved, start: '2026-10-09' }],
      [row(original)],
    ).events.length,
    0,
  );
});
void test('ESN canonical identity selected upstream survives legacy aliases and address changes', () => {
  const esn = { ...original, sourceId: 'esn' };
  const duplicate = { ...esn, id: 'c'.repeat(24) };
  assert.equal(
    reconcileOccurrences(
      [{ ...esn, venue: 'New venue' }],
      [row(esn), row(duplicate)],
    ).events[0].id,
    esn.id,
  );
  assert.equal(
    reconcileOccurrences([esn], [row(esn), row(duplicate)]).events[0].id,
    esn.id,
  );
});
void test('Shotgun passes explicit valid previous dates through normalization only with rescheduled status', async () => {
  const raw = {
    '@type': 'Event',
    name: 'Concert',
    url: original.sourceUrl,
    startDate: moved.start,
    previousStartDate: [original.start, 'invalid'],
    eventStatus: 'https://schema.org/EventRescheduled',
    location: { name: 'Venue', address: { addressLocality: 'Lyon' } },
  };
  const facts = shotgunFacts(
    `<script type="application/ld+json">${JSON.stringify(raw)}</script>`,
    original.sourceUrl,
  );
  const source = sources.find((s) => s.id === 'shotgun')!;
  assert.deepEqual(
    (await normalizeEvent(facts[0], source, moved.fetchedAt))[0].previousStarts,
    [original.start],
  );
  assert.equal(
    (
      await normalizeEvent(
        { ...raw, eventStatus: 'EventScheduled' },
        source,
        moved.fetchedAt,
      )
    )[0].previousStarts,
    undefined,
  );
});
void test('rescheduling updates one stored record and keeps private editorial facts protected', () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const file of [
      '0000_normal_ender_wiggin.sql',
      '0001_deep_the_santerians.sql',
    ])
      db.exec(
        readFileSync(new URL(`../drizzle/${file}`, import.meta.url), 'utf8'),
      );
    const put = (event: EventRecord) =>
      db
        .prepare(eventUpsert)
        .run(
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
    put(original);
    const read = () =>
      db.prepare(sourceOccurrencesQuery).all('shotgun') as StoredOccurrence[];
    const resolved = reconcileOccurrences([moved], read()).events[0];
    put(resolved);
    assert.equal(db.prepare('SELECT count(*) AS n FROM events').get()?.n, 1);
    assert.equal(
      db.prepare('SELECT start FROM events').get()?.start,
      moved.start,
    );
    db.exec("UPDATE events SET manual_locked=1,publication='draft'");
    const again = {
      ...moved,
      id: 'd'.repeat(24),
      start: '2026-10-15',
      previousStarts: [moved.start],
      fetchedAt: '2026-09-22T00:00:00Z',
    };
    put(reconcileOccurrences([again], read()).events[0]);
    const current = db.prepare('SELECT * FROM events').get()!;
    assert.equal(current.start, moved.start);
    assert.equal(current.publication, 'draft');
    assert.equal(current.review_pending, 1);
    assert.equal(JSON.parse(String(current.source_payload)).start, again.start);
    assert.equal(current.revision, 2);
  } finally {
    db.close();
  }
});
