import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { isEditor, validEdit } from '../lib/editor/policy.ts';
import { eventUpsert } from '../lib/events/upsert.ts';

void test('editor access fails closed and matches whole stable IDs', () => {
  assert.equal(isEditor('visitor', undefined), false);
  assert.equal(isEditor(undefined, 'editor'), false);
  assert.equal(isEditor('edit', 'editor'), false);
  assert.equal(isEditor('editor', ' other, editor '), true);
});
void test('corrections reject malformed identity, revision and fields', () => {
  const valid = {
    id: 'a'.repeat(24),
    revision: 0,
    title: 'Concert',
    venue: 'H7',
    publication: 'published',
    action: 'correct',
  };
  assert.equal(validEdit(valid), true);
  for (const change of [
    { id: 'x' },
    { revision: -1 },
    { revision: 1.5 },
    { title: ' ' },
    { venue: 'x'.repeat(251) },
    { publication: 'invalid-state' },
    { action: 'delete' },
  ])
    assert.equal(validEdit({ ...valid, ...change }), false);
});
void test('collection preserves corrections, flags changed facts, leaves hidden events hidden and audits only edits', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(
      readFileSync(
        new URL('../drizzle/0000_normal_ender_wiggin.sql', import.meta.url),
        'utf8',
      ),
    );
    db.exec(
      readFileSync(
        new URL('../drizzle/0001_deep_the_santerians.sql', import.meta.url),
        'utf8',
      ),
    );
    const collect = (
      title: string,
      fetchedAt: string,
      start = '2026-10-01',
      venue = 'H7',
    ) => {
      const payload = JSON.stringify({
        id: 'a'.repeat(24),
        title,
        start,
        image: { url: 'https://example.com/event.jpg', fetchedAt },
        venue,
        fetchedAt,
      });
      db.prepare(eventUpsert).run(
        'a'.repeat(24),
        'crous',
        'https://www.crous-lyon.fr/event',
        title,
        start,
        null,
        start.includes('T') ? 'datetime' : 'date',
        venue,
        'Lyon',
        payload,
        fetchedAt,
        fetchedAt,
        fetchedAt,
        payload,
      );
    };
    collect('Concert', '2026-09-11T10:00:00Z');
    collect('Concert', '2026-09-11T11:00:00Z', '2026-10-01T18:00:00Z');
    assert.equal(
      db.prepare('SELECT start FROM events').get()?.start,
      '2026-10-01T18:00:00Z',
    );
    assert.equal(
      db.prepare('SELECT precision FROM events').get()?.precision,
      'datetime',
    );
    collect('Concert', '2026-09-11T12:00:00Z');
    db.prepare(
      `UPDATE events SET title='Corrected',payload=json_set(payload,'$.title','Corrected'),publication='hidden',manual_locked=1,edited_by='editor',revision=revision+1`,
    ).run();
    collect('Concert', '2026-09-12T10:00:00Z');
    assert.equal(
      db.prepare('SELECT review_pending FROM events').get()?.review_pending,
      0,
    );
    collect(
      'Concert postponed',
      '2026-09-13T10:00:00Z',
      '2026-10-01',
      'New venue',
    );
    const row = db.prepare('SELECT * FROM events').get()!;
    assert.equal(row.title, 'Corrected');
    assert.equal(row.venue, 'H7');
    assert.equal(JSON.parse(String(row.payload)).title, 'Corrected');
    assert.equal(row.publication, 'hidden');
    assert.equal(row.review_pending, 1);
    assert.equal(
      JSON.parse(String(row.source_payload)).title,
      'Concert postponed',
    );
    assert.equal(
      db.prepare('SELECT count(*) AS n FROM editorial_audit').get()?.n,
      1,
    );
    assert.equal(
      db
        .prepare(
          "SELECT count(*) AS n FROM events WHERE publication='published'",
        )
        .get()?.n,
      0,
    );
    assert.equal(
      db
        .prepare(
          "UPDATE events SET title='stale',revision=revision+1 WHERE id=? AND revision=1",
        )
        .run('a'.repeat(24)).changes,
      0,
    );
    db.prepare(
      "UPDATE events SET payload=source_payload,title=json_extract(source_payload,'$.title'),manual_locked=0,review_pending=0,edited_by='editor',revision=revision+1",
    ).run();
    collect('Final title', '2026-09-14T10:00:00Z', '2026-10-01', 'New venue');
    assert.equal(
      db.prepare('SELECT venue FROM events').get()?.venue,
      'New venue',
    );
    assert.equal(
      db.prepare('SELECT title FROM events').get()?.title,
      'Final title',
    );
    assert.equal(
      db.prepare('SELECT count(*) AS n FROM editorial_audit').get()?.n,
      2,
    );
  } finally {
    db.close();
  }
});

void test('draft is an explicit private editorial state', () => {
  assert.equal(
    validEdit({
      id: 'a'.repeat(24),
      revision: 0,
      title: 'Draft',
      venue: 'Venue',
      publication: 'draft',
      action: 'correct',
    }),
    true,
  );
});
