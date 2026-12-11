import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventCalendar } from '../lib/events/calendar.ts';
import type { EventRecord } from '../lib/events/domain.ts';
import { validIds, parsePlan } from '../lib/saved/ids.ts';
const event: EventRecord = {
  id: 'a'.repeat(24),
  title: 'Fixture; café, fête\nSecond line',
  start: '2026-09-18',
  end: '2026-09-19',
  precision: 'date',
  venue: 'Fixture venue',
  city: 'Lyon',
  sourceId: 'fixture',
  sourceUrl: 'https://example.org/event',
  categories: [],
  priceCents: null,
  currency: null,
  status: 'scheduled',
  fetchedAt: '2026-09-11T00:00:00Z',
};
void test('date-only festival exports inclusive range as exclusive calendar end', () => {
  const text = eventCalendar(event);
  assert.ok(text.includes('DTSTART;VALUE=DATE:20260918'));
  assert.ok(text.includes('DTEND;VALUE=DATE:20260920'));
  assert.ok(!text.includes('DTSTART:20260918T'));
});
void test('overnight local times retain exact UTC instants', () => {
  const text = eventCalendar({
    ...event,
    precision: 'datetime',
    start: '2026-09-18T23:00:00+02:00',
    end: '2026-09-19T05:00:00+02:00',
  });
  assert.ok(text.includes('DTSTART:20260918T210000Z'));
  assert.ok(text.includes('DTEND:20260919T030000Z'));
});
void test('calendar escapes text and cancellation state', () => {
  const text = eventCalendar({ ...event, status: 'cancelled' });
  assert.ok(text.includes('SUMMARY:Fixture\\; café\\, fête\\nSecond line'));
  assert.ok(text.includes('STATUS:CANCELLED'));
});
void test('UTF-8 folding respects 75 octets', () => {
  const text = eventCalendar({ ...event, title: 'É'.repeat(120) });
  for (const line of text.split('\r\n'))
    assert.ok(new TextEncoder().encode(line).length <= 75);
});
void test('missing event end time is not invented', () => {
  const text = eventCalendar({
    ...event,
    precision: 'datetime',
    start: '2026-09-18T23:00:00+02:00',
    end: null,
  });
  assert.ok(!text.includes('DTEND'));
});
void test('local saves validate identifiers and cap collection', () => {
  assert.deepEqual(validIds([event.id, event.id, '<script>', null]), [
    event.id,
  ]);
  assert.equal(
    validIds(
      Array.from({ length: 105 }, (_, i) => i.toString(16).padStart(24, '0')),
    ).length,
    100,
  );
});
void test('shortlists reject malformed and excessive identifiers', () => {
  assert.equal(parsePlan('bad'), null);
  assert.equal(parsePlan(Array(51).fill(event.id).join(',')), null);
  assert.deepEqual(parsePlan(event.id + ',' + event.id), [event.id]);
});
