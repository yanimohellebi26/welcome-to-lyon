import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordBrowserOutcome } from '../lib/events/browser-budget.ts';
void test('three access failures stop collection even when cached records occur between them', () => {
  const budget = { consecutiveAccessFailures: 0, failures: 0 };
  assert.equal(recordBrowserOutcome(budget, 'access-failure'), false);
  recordBrowserOutcome(budget, 'cached');
  assert.equal(recordBrowserOutcome(budget, 'access-failure'), false);
  recordBrowserOutcome(budget, 'cached');
  assert.equal(recordBrowserOutcome(budget, 'access-failure'), true);
});
void test('a real successful response clears consecutive refusals, but ten total errors still stop the run', () => {
  const budget = { consecutiveAccessFailures: 0, failures: 0 };
  for (let i = 0; i < 9; i++) {
    assert.equal(recordBrowserOutcome(budget, 'access-failure'), false);
    recordBrowserOutcome(budget, 'success');
  }
  assert.equal(recordBrowserOutcome(budget, 'failure'), true);
});
