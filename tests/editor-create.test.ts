import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import {
  newEditorialEvent,
  insertEditorialDraft,
  insertCreationAudit,
} from '../lib/editor/create.ts';
const input = {
  title: 'Verified event',
  venue: 'Campus',
  sourceUrl: 'https://example.org/event',
  editorialText: { fr: 'Présentation vérifiée.', en: 'Verified introduction.' },
  facts: {
    start: '2026-10-01',
    end: null,
    precision: 'date',
    city: 'Lyon',
    categories: ['student'],
    status: 'scheduled',
    priceCents: null,
    evidenceUrl: 'https://example.org/event',
    evidenceNote: 'Facts checked on the official event page.',
  },
};
void test('new editorial identity is stable and translations are explicit', async () => {
  const a = await newEditorialEvent(input);
  const b = await newEditorialEvent({
    ...input,
    id: 'forged',
    publication: 'published',
  });
  assert.equal(a.id, b.id);
  assert.equal(a.sourceId, 'editorial');
  assert.equal(a.priceCents, null);
  assert.equal(a.editorialText?.fr, input.editorialText.fr);
  const missing = await newEditorialEvent({
    ...input,
    editorialText: { fr: 'Français' },
  });
  assert.equal(missing.editorialText?.en, undefined);
  await assert.rejects(
    newEditorialEvent({ ...input, editorialText: { fr: 'a'.repeat(1201) } }),
  );
  await assert.rejects(
    newEditorialEvent({ ...input, sourceUrl: 'javascript:alert(1)' }),
  );
  await assert.rejects(
    newEditorialEvent({ ...input, imageUrl: 'https://other.org/image.jpg' }),
  );
  assert.ok(
    (
      await newEditorialEvent({
        ...input,
        imageUrl: 'https://example.org/image.jpg',
      })
    ).image,
  );
});
void test('remote events require a trip category and Lyon departure', async () => {
  const remote = { ...input, facts: { ...input.facts, city: 'Paris' } };
  await assert.rejects(newEditorialEvent(remote));
  const trip = { ...remote, facts: { ...remote.facts, categories: ['trips'] } };
  await assert.rejects(newEditorialEvent(trip));
  assert.equal(
    (await newEditorialEvent({ ...trip, departureLocation: 'Lyon Part-Dieu' }))
      .departureLocation,
    'Lyon Part-Dieu',
  );
});
void test('creation persists a locked private draft with audit and rejects duplicates', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const name of [
      '0000_normal_ender_wiggin.sql',
      '0001_deep_the_santerians.sql',
    ])
      db.exec(
        readFileSync(new URL(`../drizzle/${name}`, import.meta.url), 'utf8'),
      );
    const e = await newEditorialEvent(input);
    const payload = JSON.stringify(e);
    const args = [
      e.id,
      e.sourceId,
      e.sourceUrl,
      e.title,
      e.start,
      e.end,
      e.precision,
      e.venue,
      e.city,
      payload,
      e.fetchedAt,
      e.fetchedAt,
      e.fetchedAt,
      'editor',
    ] as const;
    db.exec('BEGIN');
    db.prepare(insertEditorialDraft).run(...args);
    db.prepare(insertCreationAudit).run(e.id, 'editor', e.fetchedAt, payload);
    db.exec('COMMIT');
    const row = db
      .prepare('SELECT publication,manual_locked,revision FROM events')
      .get()!;
    assert.equal(row.publication, 'draft');
    assert.equal(row.manual_locked, 1);
    assert.equal(row.revision, 0);
    assert.equal(
      db
        .prepare(
          "SELECT count(*) AS n FROM events WHERE publication='published'",
        )
        .get()?.n,
      0,
    );
    assert.throws(() => db.prepare(insertEditorialDraft).run(...args));
    assert.equal(
      db.prepare('SELECT count(*) AS n FROM editorial_audit').get()?.n,
      1,
    );
  } finally {
    db.close();
  }
});
