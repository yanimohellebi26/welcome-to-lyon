import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import {
  eventPageQuery,
  esnOccurrenceQuery,
  eventByIdQuery,
} from '../lib/events/retrieval.ts';
import { frenchDateRange, periscopeEvent } from '../lib/events/campus.ts';
void test('cursor retrieval includes later events beyond 1,000 older rows, with stable ties and private exclusion', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(
      `CREATE TABLE events (id TEXT PRIMARY KEY,start TEXT,payload TEXT,publication TEXT,source_id TEXT,source_url TEXT DEFAULT '',first_collected TEXT DEFAULT '',manual_locked INTEGER DEFAULT 0);
      CREATE TABLE event_merges (duplicate_id TEXT,canonical_id TEXT,undone_at TEXT)`,
    );
    const put = db.prepare(
      'INSERT INTO events (id,start,payload,publication,source_id) VALUES (?,?,?,?,?)',
    );
    for (let i = 0; i < 1205; i++)
      put.run(
        String(i).padStart(5, '0'),
        i < 1100 ? '2025-01-01' : '2026-12-01',
        '{}',
        'published',
        i % 2 ? 'a' : 'b',
      );
    put.run('hidden', '2026-12-02', '{}', 'hidden', 'a');
    function read(source: string) {
      let start = '',
        id = '';
      const ids: string[] = [];
      while (true) {
        const rows = db
          .prepare(eventPageQuery)
          .all(source, source, start, start, id);
        ids.push(...rows.map((r) => String(r.id)));
        if (rows.length < 400) break;
        start = String(rows.at(-1)!.start);
        id = String(rows.at(-1)!.id);
      }
      return ids;
    }
    const ids = read('');
    assert.equal(ids.length, 1205);
    assert.equal(new Set(ids).size, 1205);
    assert.ok(ids.includes('01204'));
    assert.equal(read('a').length, 602);
    assert.ok(!ids.includes('hidden'));
  } finally {
    db.close();
  }
});
void test('explicit French ranges preserve source end dates without inventing daily events', () => {
  assert.deepEqual(frenchDateRange('du 7 au 25 septembre 2026'), {
    start: '2026-09-07',
    end: '2026-09-25',
  });
  assert.deepEqual(frenchDateRange('du 1 septembre 2026 au 30 avril 2027'), {
    start: '2026-09-01',
    end: '2027-04-30',
  });
  assert.equal(frenchDateRange('du 25 au 7 septembre 2026'), null);
  assert.equal(frenchDateRange('Mise à jour le 16 septembre 2026'), null);
});
void test('Périscope dates come from event facts and offsite venues are rejected', () => {
  const page = (venue: string) =>
    `<div class="concertcard"><h1>Live</h1><span class="cctd">jeudi 17 septembre 2026</span><span class="ccth">21h00</span><a href="https://www.periscope-lyon.com/le-periscope/"><div>${venue}</div></a></div><div class="clear">`;
  assert.equal(
    periscopeEvent(
      page('Grande Scène'),
      'https://www.periscope-lyon.com/concerts/live/',
    )?.startDate,
    '2026-09-17T19:00:00.000Z',
  );
  assert.equal(
    periscopeEvent(
      page('Hors les murs'),
      'https://www.periscope-lyon.com/concerts/live/',
    ),
    null,
  );
});

void test('ESN address changes reuse the original occurrence, keep old links and honour editorial hiding', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(
      `CREATE TABLE events (id TEXT PRIMARY KEY,start TEXT,payload TEXT,publication TEXT,source_id TEXT,source_url TEXT,first_collected TEXT,manual_locked INTEGER DEFAULT 0);
      CREATE TABLE event_merges (duplicate_id TEXT,canonical_id TEXT,undone_at TEXT)`,
    );
    const put = db.prepare(
      'INSERT INTO events (id,start,payload,publication,source_id,source_url,first_collected) VALUES (?,?,?,?,?,?,?)',
    );
    put.run(
      'old',
      '2026-09-18',
      '{"title":"Updated place"}',
      'published',
      'esn',
      'https://www.esnlyon.org/event',
      '2026-09-16',
    );
    put.run(
      'duplicate',
      '2026-09-18',
      '{"title":"Old copy"}',
      'published',
      'esn',
      'https://www.esnlyon.org/event',
      '2026-09-17',
    );
    put.run(
      'next-date',
      '2026-09-19',
      '{}',
      'published',
      'esn',
      'https://www.esnlyon.org/event',
      '2026-09-17',
    );
    assert.equal(
      db
        .prepare(esnOccurrenceQuery)
        .get('https://www.esnlyon.org/event', '2026-09-18')?.id,
      'old',
    );
    assert.equal(
      db.prepare(eventPageQuery).all('esn', 'esn', '', '', '').length,
      2,
    );
    assert.equal(
      JSON.parse(String(db.prepare(eventByIdQuery).get('duplicate')?.payload))
        .title,
      'Updated place',
    );
    for (const publication of ['hidden', 'draft']) {
      db.prepare(
        "UPDATE events SET publication=?,manual_locked=1 WHERE id='duplicate'",
      ).run(publication);
      assert.equal(db.prepare(eventByIdQuery).get('old'), undefined);
      assert.equal(db.prepare(eventByIdQuery).get('duplicate'), undefined);
      assert.equal(
        db.prepare(eventPageQuery).all('esn', 'esn', '', '', '').length,
        1,
      );
    }
  } finally {
    db.close();
  }
});
