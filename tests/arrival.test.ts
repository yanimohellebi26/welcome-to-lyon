import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addMonths,
  allSteps,
  currentPhase,
  dueDate,
  nextSteps,
  phaseDates,
  stepsFor,
} from '../lib/arrival/steps.ts';
import { allGroups, meetupsOn } from '../lib/groups/groups.ts';

void test('months later keeps the day, or the last one of a shorter month', () => {
  assert.equal(addMonths('2027-01-15', 3), '2027-04-15');
  assert.equal(addMonths('2026-11-30', 3), '2027-02-28');
  assert.equal(addMonths('2026-10-31', 1), '2026-11-30');
});

void test('the visa deadline counts three months from arrival', () => {
  const visa = allSteps.find((s) => s.id === 'vls-ts-validation')!;
  assert.equal(dueDate(visa, '2027-01-10'), '2027-04-10');
  assert.equal(dueDate(visa, ''), null);
});

void test('European students never see the visa steps, others never see the card', () => {
  const ids = (origin: 'eu' | 'non-eu') => stepsFor(origin).map((s) => s.id);
  assert.ok(!ids('eu').includes('vls-ts-validation'));
  assert.ok(!ids('eu').includes('permit-renewal'));
  assert.ok(!ids('non-eu').includes('ehic'));
});

void test('the phase follows the arrival date', () => {
  assert.equal(currentPhase('', '2026-12-24'), 'before');
  assert.equal(currentPhase('2027-01-10', '2026-12-24'), 'before');
  assert.equal(currentPhase('2026-12-20', '2026-12-24'), 'week1');
  assert.equal(currentPhase('2026-12-01', '2026-12-24'), 'month1');
  assert.equal(currentPhase('2026-09-01', '2026-12-24'), 'later');
  assert.deepEqual(phaseDates('week1', '2027-01-10'), {
    from: '2027-01-10',
    to: '2027-01-16',
  });
});

void test('a legal deadline comes first once in France, done steps disappear', () => {
  const profile = { origin: 'non-eu', arrival: '2026-12-20' } as const;
  assert.equal(nextSteps(profile, [], '2026-12-24')[0].id, 'vls-ts-validation');
  assert.notEqual(
    nextSteps(profile, ['vls-ts-validation'], '2026-12-24')[0].id,
    'vls-ts-validation',
  );
});

void test('every step is complete in both languages, with official links', () => {
  assert.equal(new Set(allSteps.map((s) => s.id)).size, allSteps.length);
  for (const s of allSteps) {
    assert.ok(s.title.fr && s.title.en && s.summary.fr && s.summary.en, s.id);
    assert.equal(s.steps.fr.length, s.steps.en.length, s.id);
    assert.equal(s.needs.fr.length, s.needs.en.length, s.id);
    assert.match(s.link.url, /^https:\/\//, s.id);
    assert.match(s.source.url, /^https:\/\//, s.id);
    assert.match(s.checked, /^20\d\d-\d\d-\d\d$/, s.id);
  }
});

void test('meet-ups of a day are open to everyone and in order', () => {
  const closed = new Set(
    allGroups.filter((g) => g.open === false).map((g) => g.id),
  );
  for (let day = 1; day <= 7; day++) {
    const list = meetupsOn(day);
    assert.ok(list.every((x) => !closed.has(x.group.id)));
    const hours = list.map((x) => x.meetup.from ?? '99');
    assert.deepEqual(hours, hours.toSorted());
  }
});
