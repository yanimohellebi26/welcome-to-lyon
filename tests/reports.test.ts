import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import {
  insertReport,
  resolveReport,
  validReport,
} from '../lib/editor/reports.ts';
void test('report validation rejects malformed IDs, reasons, empty and excessive detail', () => {
  const valid = {
    eventId: 'a'.repeat(24),
    reason: 'date',
    details: 'The date has changed.',
  };
  assert.equal(validReport(valid), true);
  for (const v of [
    null,
    [],
    { ...valid, eventId: '../editor' },
    { ...valid, reason: 'spam' },
    { ...valid, details: '          ' },
    { ...valid, details: 'a'.repeat(1501) },
  ])
    assert.equal(validReport(v), false);
});
void test('reports are bounded, deduplicated, private to review, and cannot modify event facts', () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const file of readdirSync('drizzle')
      .filter((f) => f.endsWith('.sql'))
      .sort())
      db.exec(readFileSync(`drizzle/${file}`, 'utf8'));
    db.prepare(
      `INSERT INTO events (id,source_id,source_url,title,start,precision,venue,city,payload,first_collected,last_fetched,last_changed) VALUES (?,'test','https://example.com','Fixture','2026-10-01','date','Fixture','Lyon','{}','','','')`,
    ).run('a'.repeat(24));
    const submit = (id: string, details: string, eventId = 'a'.repeat(24)) =>
      db
        .prepare(insertReport)
        .run(
          id,
          'date',
          details,
          '2026-09-14T12:00:00Z',
          eventId,
          '2026-09-13T12:00:00Z',
          'date',
          details,
        ).changes;
    assert.equal(submit('one', 'The date has changed.'), 1);
    assert.equal(submit('two', 'The date has changed.'), 0);
    assert.equal(
      submit('missing', 'Another date correction', 'b'.repeat(24)),
      0,
    );
    db.exec("UPDATE events SET publication='hidden'");
    assert.equal(submit('hidden', 'Another date correction'), 0);
    db.exec("UPDATE events SET publication='published'");
    for (let i = 0; i < 9; i++)
      assert.equal(submit(`report-${i}`, `Date correction number ${i}`), 1);
    assert.equal(submit('limited', 'Limit reached report'), 0);
    assert.equal(db.prepare('SELECT payload FROM events').get()?.payload, '{}');
    assert.equal(
      db
        .prepare(resolveReport)
        .run('resolved', '2026-09-14T13:00:00Z', 'editor', 'one').changes,
      1,
    );
    assert.equal(
      db
        .prepare(resolveReport)
        .run('dismissed', '2026-09-14T14:00:00Z', 'other', 'one').changes,
      0,
    );
    const report = db
      .prepare("SELECT * FROM correction_reports WHERE id='one'")
      .get()!;
    assert.equal(report.resolved_by, 'editor');
    assert.equal(report.status, 'resolved');
    assert.equal(report.details, 'The date has changed.');
  } finally {
    db.close();
  }
});
