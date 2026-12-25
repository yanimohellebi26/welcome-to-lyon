import assert from 'node:assert/strict';
import test from 'node:test';
import type { EventRecord } from '../lib/events/domain.ts';
import {
  nextSession,
  sharedCache,
  startingFirst,
  underWay,
  validPeriod,
} from '../lib/events/period.ts';

const now = new Date('2026-12-24T12:00:00Z');
const event = (id: string, start: string, end: string | null) =>
  ({ id, start, end }) as EventRecord;
const contest = event('contest', '2026-09-28', '2027-04-13');
const tonight = event('tonight', '2026-12-24', null);
const saturday = event('saturday', '2026-12-26T09:30:00.000Z', null);

void test('a shared copy of a page never outlives the day in Lyon', () => {
  // 23:00 UTC is midnight in Lyon in winter, 22:00 UTC in summer.
  assert.equal(
    sharedCache(new Date('2026-12-24T22:00:00Z')),
    's-maxage=900, stale-while-revalidate=2700',
  );
  assert.equal(
    sharedCache(new Date('2026-07-14T21:55:00Z')),
    's-maxage=300, stale-while-revalidate=0',
  );
});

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

void test('a repeated event shows the session of the chosen day', () => {
  const quiz = {
    ...event('quiz', '2026-12-26T19:00:00.000Z', null),
    sessions: [
      { start: '2026-12-26T19:00:00.000Z', end: null },
      { start: '2027-01-02T19:00:00.000Z', end: null },
    ],
  } as EventRecord;
  assert.equal(nextSession(quiz, '', now)?.start, '2026-12-26T19:00:00.000Z');
  assert.equal(
    nextSession(quiz, '2027-01-02', now)?.start,
    '2027-01-02T19:00:00.000Z',
  );
  assert.equal(nextSession(quiz, '2027-01-03', now), null);
});

void test('a period is a known name or a real day', () => {
  assert.ok(validPeriod('') && validPeriod('weekend'));
  assert.ok(validPeriod('2027-01-02'));
  assert.ok(!validPeriod('2027-02-30') && !validPeriod('demain'));
});
