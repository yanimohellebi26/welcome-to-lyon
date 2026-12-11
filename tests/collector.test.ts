import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jsonLdEvents, normalizeEvent } from '../lib/events/collector.ts';
import { sources } from '../lib/events/sources.ts';
import {
  validDate,
  matches,
  upcoming,
  isSourceDue,
} from '../lib/events/domain.ts';
const source = sources.find((source) => source.id === 'ninkasi')!;
const fixture = {
  name: 'Test fixture, never production',
  startDate: '2026-09-11',
  url: 'https://www.ninkasi.fr/agenda/test-fixture/',
  location: { name: 'Fixture venue', address: { addressLocality: 'Lyon' } },
};
void test('missing and invalid dates are not fabricated', async () => {
  assert.equal(
    (
      await normalizeEvent(
        { ...fixture, startDate: null },
        source,
        '2026-09-10',
      )
    ).length,
    0,
  );
  assert.equal(validDate('2026-02-30'), false);
  assert.equal(validDate('2026-09-11T23:00:00'), false);
});
void test('out-of-area venues are rejected', async () => {
  assert.equal(
    (
      await normalizeEvent(
        {
          ...fixture,
          location: { name: 'Other', address: { addressLocality: 'Rouen' } },
        },
        source,
        '2026-09-10',
      )
    ).length,
    0,
  );
});
void test('unknown and generic schema offer prices do not become free', async () => {
  const [e] = await normalizeEvent(
    { ...fixture, offers: { price: 0, priceCurrency: 'EUR' } },
    source,
    '2026-09-10',
  );
  assert.equal(e.priceCents, null);
  assert.equal(matches(e, '', '', true), false);
});
void test('stable occurrence identity; distinct dates stay distinct', async () => {
  const [a] = await normalizeEvent(fixture, source, '2026-09-10');
  const [b] = await normalizeEvent(fixture, source, '2026-09-11');
  const [c] = await normalizeEvent(
    { ...fixture, startDate: '2026-09-12' },
    source,
    '2026-09-10',
  );
  assert.equal(a.id, b.id);
  assert.notEqual(a.id, c.id);
});
void test('checkpoint and malformed structured data fail explicitly', () => {
  assert.throws(() =>
    jsonLdEvents('<title>Vercel Security Checkpoint</title>'),
  );
  assert.throws(() =>
    jsonLdEvents('<script type="application/ld+json">{bad}</script>'),
  );
});
void test('nested schema graphs parsed without script execution', () => {
  assert.equal(
    jsonLdEvents(
      '<script type="application/ld+json">{"@graph":[{"@type":"MusicEvent","name":"fixture"}]}</script>',
    )[0].name,
    'fixture',
  );
});
void test('Friday event stays discoverable after midnight and expires at end', async () => {
  const [e] = await normalizeEvent(
    {
      ...fixture,
      startDate: '2026-09-11T23:00:00+02:00',
      endDate: '2026-09-12T05:00:00+02:00',
    },
    source,
    '2026-09-10',
  );
  assert.equal(upcoming(e, new Date('2026-09-12T00:00:00+02:00')), true);
  assert.equal(upcoming(e, new Date('2026-09-12T06:00:00+02:00')), false);
});
void test('date-only event preserves date precision', async () => {
  const [e] = await normalizeEvent(fixture, source, '2026-09-10');
  assert.equal(e.precision, 'date');
  assert.equal(e.start, '2026-09-11');
});
void test('malformed Lyon null location is rejected', async () => {
  assert.equal(
    (
      await normalizeEvent(
        {
          ...fixture,
          location: {
            name: 'Fixture',
            address: { addressLocality: 'Lyon null' },
          },
        },
        source,
        '2026-09-10',
      )
    ).length,
    0,
  );
});
void test('missing canonical URL is not invented', async () => {
  assert.equal(
    (await normalizeEvent({ ...fixture, url: undefined }, source, '2026-09-10'))
      .length,
    0,
  );
});

void test('daily cadence follows Paris calendar days rather than skipping a morning after an afternoon import', () => {
  assert.equal(
    isSourceDue(
      24,
      '2026-09-10T16:00:00+02:00',
      new Date('2026-09-11T07:17:00+02:00'),
    ),
    true,
  );
  assert.equal(
    isSourceDue(
      24,
      '2026-09-10T07:00:00+02:00',
      new Date('2026-09-10T16:00:00+02:00'),
    ),
    false,
  );
  assert.equal(
    isSourceDue(
      168,
      '2026-09-10T07:00:00+02:00',
      new Date('2026-09-16T07:17:00+02:00'),
    ),
    false,
  );
});
