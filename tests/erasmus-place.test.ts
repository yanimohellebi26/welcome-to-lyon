import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseErasmusPlace,
  parisInstant,
} from '../lib/events/erasmus-place.ts';
const fixture =
  '<h1>Fixture party</h1><p>Où : Café Oz Lyon Date : mercredi 23 septembre 2026 Horaire : 23:00 Horaire de fin : 05:00 Prix : Gratuit avant 00:30</p>';
void test('French event facts retain overnight Paris times', () => {
  const e = parseErasmusPlace(fixture, 'https://erasmusplace.com/fixture');
  assert.equal(e?.startDate, '2026-09-23T21:00:00.000Z');
  assert.equal(e?.endDate, '2026-09-24T03:00:00.000Z');
});
void test('Lyon URL cannot establish venue geography', () =>
  assert.equal(
    parseErasmusPlace(
      fixture.replace('Café Oz Lyon', 'Café Oz Bordeaux'),
      'https://erasmusplace.com/region/lyon/evenements/test/',
    ),
    null,
  ));
void test('missing event date is not inferred', () =>
  assert.equal(
    parseErasmusPlace(
      '<h1>Fixture</h1><p>Lyon</p>',
      'https://erasmusplace.com/fixture',
    ),
    null,
  ));
void test('ambiguous and missing DST hours are not fabricated', () => {
  assert.equal(parisInstant('2026-10-25', '02:30'), null);
  assert.equal(parisInstant('2026-03-29', '02:30'), null);
});
import { normalizeEvent } from '../lib/events/collector.ts';
import { sources } from '../lib/events/sources.ts';
void test('parsed Erasmus Place facts pass the publication validator', async () => {
  const source = sources.find((s) => s.id === 'erasmus-place')!;
  const raw = parseErasmusPlace(
    fixture,
    'https://erasmusplace.com/region/lyon/evenements/fixture/',
  );
  assert.ok(raw);
  const events = await normalizeEvent(raw, source, '2026-09-10T00:00:00Z');
  assert.equal(events.length, 1);
  assert.equal(events[0].priceCents, null);
  assert.ok(events[0].categories.includes('student'));
});
void test('event theme distinguishes otherwise identical party names', () => {
  const html = fixture.replace(
    '</h1>',
    '</h1><div class="elementor-widget-container">Italian night</div>',
  );
  assert.equal(
    parseErasmusPlace(html, 'https://erasmusplace.com/fixture')?.name,
    'Fixture party — Italian night',
  );
});
