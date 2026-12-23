import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import {
  duplicatePairQuery,
  duplicateScanQuery,
  type DuplicateRecord,
} from '../lib/editor/duplicates.ts';
import {
  activeMerge,
  activeMergesQuery,
  insertMerge,
  mergeProblem,
  undoMerge,
  validMerge,
  type ActiveMergeRow,
} from '../lib/editor/merges.ts';
import { eventByIdQuery, eventPageQuery } from '../lib/events/retrieval.ts';
import { eventUpsert } from '../lib/events/upsert.ts';

const now = new Date('2026-09-21T12:00:00Z');
const at = now.toISOString();
const id = (letter: string) => letter.repeat(24);
const facts = {
  title: 'Zélie',
  start: '2026-10-01',
  end: null as string | null,
  precision: 'date',
  venue: 'La Rayonne',
  city: 'Villeurbanne',
  priceCents: null,
  currency: null,
  status: 'scheduled',
  fetchedAt: at,
};
function catalogue() {
  const db = new DatabaseSync(':memory:');
  for (const file of readdirSync('drizzle')
    .filter((name) => name.endsWith('.sql'))
    .sort())
    db.exec(readFileSync(`drizzle/${file}`, 'utf8'));
  const collect = (
    letter: string,
    sourceId: string,
    changed: Partial<typeof facts> = {},
    sourceUrl = `https://example.org/${letter}`,
  ) => {
    const e = { ...facts, ...changed, id: id(letter), sourceId, sourceUrl };
    const payload = JSON.stringify(e);
    db.prepare(eventUpsert).run(
      e.id,
      sourceId,
      sourceUrl,
      e.title,
      e.start,
      e.end,
      e.precision,
      e.venue,
      e.city,
      payload,
      at,
      at,
      at,
      payload,
    );
  };
  const revision = (letter: string) =>
    Number(
      db.prepare('SELECT revision FROM events WHERE id=?').get(id(letter))
        ?.revision,
    );
  const merge = (
    duplicate: string,
    kept: string,
    name = `${duplicate}-${kept}`,
    revisions = [revision(duplicate), revision(kept)],
  ) =>
    db
      .prepare(insertMerge)
      .run(
        name,
        'Same poster and venue',
        at,
        'editor',
        id(kept),
        id(duplicate),
        ...revisions,
      ).changes;
  const undo = (name: string) =>
    db.prepare(undoMerge).run(at, 'second-editor', name).changes;
  const listed = (source = '') =>
    db
      .prepare(eventPageQuery)
      .all(source, source, '', '', '')
      .map((row) => String(row.id)[0]);
  const find = (letter: string) => {
    const row = db.prepare(eventByIdQuery).get(id(letter));
    return row
      ? {
          source: JSON.parse(String(row.payload)).sourceId as string,
          mergedInto: row.mergedInto,
        }
      : undefined;
  };
  const scan = () =>
    db
      .prepare(duplicateScanQuery)
      .all('2026-09-20')
      .map((row) => String(row.id)[0]);
  const pair = (a: string, b: string) =>
    db
      .prepare(duplicatePairQuery)
      .all(id(a), id(b)) as unknown as DuplicateRecord[];
  const active = () =>
    (db.prepare(activeMergesQuery).all(0) as unknown as ActiveMergeRow[]).map(
      activeMerge,
    );
  return { db, collect, merge, undo, listed, find, scan, pair, active };
}

void test('merge input needs two distinct IDs, revisions and a verification note', () => {
  const valid = {
    duplicateId: id('a'),
    duplicateRevision: 0,
    canonicalId: id('b'),
    canonicalRevision: 3,
    note: 'Same poster and venue',
  };
  assert.equal(validMerge(valid), true);
  for (const changed of [
    { canonicalId: id('a') },
    { duplicateId: '../editor' },
    { duplicateRevision: -1 },
    { canonicalRevision: '3' },
    { note: '         x' },
    { note: 'x'.repeat(1001) },
  ])
    assert.equal(validMerge({ ...valid, ...changed }), false);
  for (const value of [null, [], 'merge'])
    assert.equal(validMerge(value), false);
});

void test('merge lists one event, sends the old ID to it, and undo restores both', () => {
  const c = catalogue();
  try {
    c.collect('a', 'rayonne');
    c.collect('b', 'shotgun');
    const before = c.db.prepare('SELECT * FROM events ORDER BY id').all();
    assert.equal(mergeProblem(c.pair('a', 'b'), false, now), null);
    assert.equal(c.merge('a', 'b', 'first'), 1);
    assert.deepEqual(c.listed(), ['b']);
    assert.deepEqual(c.scan(), ['b']);
    assert.deepEqual(c.find('a'), { source: 'shotgun', mergedInto: id('b') });
    assert.deepEqual(c.find('b'), { source: 'shotgun', mergedInto: null });
    // Filtering by the duplicate's source still finds the event.
    assert.deepEqual(c.listed('rayonne'), ['b']);
    // Neither record is altered, so there is nothing to reconstruct.
    assert.deepEqual(
      c.db.prepare('SELECT * FROM events ORDER BY id').all(),
      before,
    );

    assert.equal(c.undo('first'), 1);
    assert.equal(c.undo('first'), 0);
    assert.deepEqual(c.listed(), ['a', 'b']);
    assert.deepEqual(c.listed('rayonne'), ['a']);
    assert.deepEqual(c.find('a'), { source: 'rayonne', mergedInto: null });
    assert.deepEqual(c.active(), []);

    // The opposite decision stays possible, and history keeps every step.
    assert.equal(c.merge('b', 'a', 'second'), 1);
    assert.deepEqual(c.listed(), ['a']);
    const audit = c.db
      .prepare('SELECT * FROM editorial_audit ORDER BY id')
      .all()
      .map((row) => [
        String(row.event_id)[0],
        row.actor,
        JSON.parse(String(row.before)).mergedInto,
        JSON.parse(String(row.after)).mergedInto,
      ]);
    assert.deepEqual(audit, [
      ['a', 'editor', null, id('b')],
      ['a', 'second-editor', id('b'), null],
      ['b', 'editor', null, id('a')],
    ]);
  } finally {
    c.db.close();
  }
});

void test('stale facts, private events, repeated merges and chains are refused without audit', () => {
  const c = catalogue();
  try {
    c.collect('a', 'rayonne');
    c.collect('b', 'shotgun');
    c.collect('c', 'ninkasi');
    c.collect('a', 'rayonne'); // A refresh advances the revision.
    assert.equal(c.merge('a', 'b', 'stale', [0, 0]), 0);
    c.db
      .prepare("UPDATE events SET publication='hidden' WHERE id=?")
      .run(id('c'));
    assert.equal(c.merge('a', 'c'), 0);
    c.db.exec("UPDATE events SET publication='published'");
    assert.equal(c.merge('a', 'a'), 0);
    assert.equal(
      c.db.prepare('SELECT count(*) AS n FROM editorial_audit').get()?.n,
      0,
    );
    assert.equal(c.merge('a', 'b'), 1);
    assert.equal(c.merge('a', 'c'), 0); // Already merged.
    assert.equal(c.merge('b', 'c'), 0); // Would leave a pointing at a duplicate.
    assert.equal(c.merge('c', 'a'), 0); // Target is itself a duplicate.
    assert.equal(c.merge('c', 'b'), 1); // Several duplicates of one event.
    assert.deepEqual(c.listed(), ['b']);
  } finally {
    c.db.close();
  }
});

void test('server recheck refuses unrelated events and unconfirmed separate sessions', () => {
  const c = catalogue();
  try {
    const time = (hour: string) => ({
      start: `2026-10-01T${hour}:00:00Z`,
      precision: 'datetime',
    });
    c.collect('a', 'rayonne', time('18'));
    c.collect('b', 'shotgun', time('20'));
    c.collect('c', 'ninkasi', { title: 'Another night' });
    c.collect('d', 'rayonne', time('18'));
    assert.match(mergeProblem(c.pair('a', 'b'), false, now)!, /times differ/);
    assert.equal(mergeProblem(c.pair('a', 'b'), true, now), null);
    assert.match(mergeProblem(c.pair('a', 'c'), true, now)!, /no longer/);
    assert.match(mergeProblem(c.pair('a', 'd'), true, now)!, /no longer/);
    assert.match(mergeProblem(c.pair('a', 'e'), true, now)!, /no longer/);
  } finally {
    c.db.close();
  }
});

void test('collection keeps the decision, and later differences or hiding are flagged', () => {
  const c = catalogue();
  try {
    c.collect('a', 'rayonne');
    c.collect('b', 'shotgun');
    c.merge('a', 'b');
    c.collect('a', 'rayonne');
    c.collect('b', 'shotgun');
    assert.deepEqual(c.listed(), ['b']);
    assert.equal(c.active()[0].drifted, false);
    c.collect('b', 'shotgun', { start: '2026-10-08' });
    assert.equal(c.active()[0].drifted, true);
    // Hiding the kept event hides the whole merged event, never half of it.
    c.db
      .prepare("UPDATE events SET publication='hidden' WHERE id=?")
      .run(id('b'));
    assert.equal(c.active()[0].kept.publication, 'hidden');
    assert.deepEqual(c.listed(), []);
    assert.equal(c.find('a'), undefined);
  } finally {
    c.db.close();
  }
});

void test('an old ESN alias follows the merge of its occurrence', () => {
  const c = catalogue();
  try {
    const url = 'https://www.esnlyon.org/event';
    c.collect('a', 'esn', {}, url);
    c.collect('b', 'esn', { venue: 'Old address' }, url);
    c.collect('c', 'shotgun');
    assert.deepEqual(c.scan(), ['a', 'c']);
    assert.equal(c.merge('a', 'c'), 1);
    assert.deepEqual(c.listed(), ['c']);
    assert.deepEqual(c.find('b'), { source: 'shotgun', mergedInto: id('c') });
    c.undo('a-c');
    // The reverse: a duplicate merged into an ESN occurrence.
    assert.equal(c.merge('c', 'a'), 1);
    assert.deepEqual(c.find('c'), { source: 'esn', mergedInto: id('a') });
    assert.deepEqual(c.find('b'), { source: 'esn', mergedInto: null });
  } finally {
    c.db.close();
  }
});
