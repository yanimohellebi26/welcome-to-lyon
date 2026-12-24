import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { snapshotEvents } from '../demo/snapshot.ts';

const now = new Date('2026-12-24T12:00:00Z');
const event = (over: Record<string, unknown> = {}) => ({
  id: 'a'.repeat(24),
  payload: JSON.stringify({
    title: 'Concert',
    start: '2027-01-10T18:00:00.000Z',
    end: null,
    precision: 'datetime',
    venue: 'La Rayonne',
    city: 'Villeurbanne',
    sourceId: 'rayonne',
    sourceUrl: 'https://larayonne.org/evenement/x/',
    categories: ['music'],
    priceCents: null,
    currency: null,
    status: 'scheduled',
    fetchedAt: '2026-12-22T21:15:46.384Z',
    image: {
      url: 'https://larayonne.org/a.jpg',
      rights: 'publisher-reference',
    },
    ...over,
  }),
});

void test('the snapshot drops publisher artwork and keeps the source link', () => {
  const [kept] = snapshotEvents([event()], now);
  assert.equal(kept.image, undefined);
  assert.equal(kept.sourceUrl, 'https://larayonne.org/evenement/x/');
});

void test('the snapshot drops Shotgun listings, by source and by link', () => {
  assert.deepEqual(
    snapshotEvents(
      [
        event({ sourceId: 'shotgun' }),
        event({ sourceUrl: 'https://shotgun.live/fr/events/x' }),
      ],
      now,
    ),
    [],
  );
});

void test('the snapshot drops past events', () => {
  const past = event({ start: '2026-12-01T18:00:00.000Z' });
  assert.deepEqual(snapshotEvents([past], now), []);
});

void test('the committed snapshot holds no artwork and no Shotgun listing', () => {
  const text = readFileSync(
    new URL('../data/snapshot.json', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(text, /shotgun|publisher-reference/i);
  assert.ok(JSON.parse(text).events.length > 100);
});
