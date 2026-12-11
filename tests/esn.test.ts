import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esnCalendar } from '../lib/events/esn.ts';
const base = 'https://www.esnlyon.org/page/agenda';
const event = {
  privacy: 0,
  title: 'Activity',
  start: '2026-09-18T19:00:00+02:00',
  end: '2026-09-18T23:00:00+02:00',
  dealUrl: '/collect/description/1-activity',
  address: '',
};
void test('ESN uses explicit location line when structured address is empty, without importing contacts', () => {
  const result = esnCalendar(
    [
      {
        ...event,
        description:
          'Contact: private contact\n📍 Venue (10 Street, 69001 Lyon)\nOther text',
      },
    ],
    base,
  );
  assert.equal(result.raw.length, 1);
  assert.equal(result.raw[0].location.address.addressLocality, 'Lyon');
  assert.equal(result.raw[0].location.name, 'Venue (10 Street, 69001 Lyon)');
  assert.ok(!JSON.stringify(result).includes('private contact'));
});
void test('ESN resolves verified meeting landmark and supports HTML location lines', () => {
  assert.equal(
    esnCalendar(
      [
        {
          ...event,
          description:
            '<p>📍 Place des Terreaux, infront of the fountain</p><p>Other text</p>',
        },
      ],
      base,
    ).raw.length,
    1,
  );
});
void test('ESN does not infer trip geography from organiser or another sentence, and explains exclusions', () => {
  const result = esnCalendar(
    [
      {
        ...event,
        description: 'ESN Lyon presents\n📍 Lac du Bourget, Chambéry',
      },
      { ...event, description: '69001 Lyon mentioned elsewhere' },
    ],
    base,
  );
  assert.equal(result.raw.length, 0);
  assert.deepEqual(
    result.excluded.map((e) => e.reason),
    ['outside-lyon-area', 'unverified-location'],
  );
});
void test('ESN preserves structured location and excludes private or foreign-origin entries', () => {
  const result = esnCalendar(
    [
      {
        ...event,
        address: 'Venue 69100 VILLEURBANNE France',
        description: '📍 Somewhere else',
      },
      { ...event, privacy: 1, title: 'Private title' },
      { ...event, dealUrl: 'https://other.example/event' },
    ],
    base,
  );
  assert.equal(result.raw[0].location.name, 'Venue 69100 VILLEURBANNE France');
  assert.equal(result.privateCount, 1);
  assert.ok(!JSON.stringify(result).includes('Private title'));
  assert.equal(result.excluded[0].reason, 'invalid-source-url');
});

void test('ESN trips preserve their real non-Lyon destination and receive an explicit trip marker', () => {
  const parsed = esnCalendar(
    [
      {
        ...event,
        title: 'CosmoTrip to Lac du Bourget',
        description: '📍 Lac du Bourget, Chambéry',
      },
    ],
    base,
  );
  assert.equal(parsed.raw.length, 1);
  assert.equal(parsed.raw[0].trip, true);
  assert.equal(parsed.raw[0].location.address.addressLocality, 'Chambéry');
});

void test('a local welcome weekend is not automatically a trip', () => {
  const parsed = esnCalendar(
    [{ ...event, title: 'Welcome Weekend', address: 'Venue 69001 Lyon' }],
    base,
  );
  assert.equal(parsed.raw[0].trip, false);
});
