import assert from 'node:assert/strict';
import test from 'node:test';
import type { EventRecord } from '../lib/events/domain.ts';
import { startingFirst, underWay } from '../lib/events/period.ts';

const now = new Date('2026-12-24T12:00:00Z');
const event = (id: string, start: string, end: string | null) =>
  ({ id, start, end }) as EventRecord;
const contest = event('contest', '2026-09-28', '2027-04-13');
const tonight = event('tonight', '2026-12-24', null);
const saturday = event('saturday', '2026-12-26T09:30:00.000Z', null);

void test('a run that began months ago never opens the agenda', () => {
  assert.deepEqual(
    startingFirst([contest, tonight, saturday], now).map((e) => e.id),
    ['tonight', 'saturday', 'contest'],
  );
});

void test('a night that runs past midnight keeps its own date', () => {
  const night = event(
    'night',
    '2026-12-23T22:00:00.000Z',
    '2026-12-24T05:00:00.000Z',
  );
  assert.equal(underWay(night, new Date('2026-12-24T01:00:00Z')), false);
});

void test('a run starting today or later is not under way', () => {
  assert.equal(underWay(event('x', '2026-12-24', '2027-01-10'), now), false);
  assert.equal(underWay(contest, now), true);
});
