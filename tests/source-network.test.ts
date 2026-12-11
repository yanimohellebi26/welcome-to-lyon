import test from 'node:test';
import assert from 'node:assert/strict';
import { sourceNetwork } from '../scripts/source-network.mjs';

void test('DNS readiness reports the source host, success, failures and timeout without fetching content', async () => {
  let checked = '';
  const result = await sourceNetwork('https://example.org/events?q=private', {
    resolve: async (host: string) => {
      checked = host;
    },
  });
  assert.equal(checked, 'example.org');
  assert.equal(result.ready, true);
  const offline = await sourceNetwork('https://example.org/events', {
    resolve: async () => {
      throw Object.assign(new Error('details'), { code: 'EAI_AGAIN' });
    },
  });
  assert.equal(offline.ready, false);
  assert.equal(offline.message, 'DNS unavailable for example.org: EAI_AGAIN');
  const timeout = await sourceNetwork('https://example.org', {
    resolve: () => new Promise(() => {}),
    timeoutMs: 5,
  });
  assert.equal(timeout.ready, false);
  assert.match(timeout.message!, /DNS_TIMEOUT/);
});
