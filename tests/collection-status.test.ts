import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectionStatus } from '../lib/events/collection-status.ts';
void test('a saved batch with inaccessible details must not report complete success', () => {
  assert.equal(
    collectionStatus({
      truncated: false,
      failedDetails: ['https://example.com/event'],
    }),
    'partial',
  );
  assert.equal(
    collectionStatus({ truncated: true, failedDetails: [] }),
    'partial',
  );
  assert.equal(collectionStatus({ empty: true, truncated: true }), 'partial');
});
void test('verified empty feeds and complete collection remain distinct', () => {
  assert.equal(collectionStatus({ empty: true, truncated: false }), 'empty');
  assert.equal(
    collectionStatus({ truncated: false, failedDetails: [] }),
    'success',
  );
});
