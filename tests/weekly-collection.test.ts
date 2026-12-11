import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  copyFile,
  writeFile,
  readFile,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { completed, due, reportStatus } from '../scripts/collection-policy.mjs';

void test('incomplete sources retry after delay, never beyond four attempts', () => {
  assert.equal(completed({ status: 'partial' }), false);
  assert.equal(
    completed({ status: 'success', failedDetails: ['missing'] }),
    false,
  );
  assert.equal(completed({ status: 'empty' }), true);
  assert.equal(
    due(
      {
        attempts: 1,
        result: { status: 'running' },
        nextRetryAt: new Date(2000).toISOString(),
      },
      1000,
    ),
    false,
  );
  assert.equal(
    due(
      {
        attempts: 1,
        result: { status: 'running' },
        nextRetryAt: new Date(2000).toISOString(),
      },
      3000,
    ),
    true,
  );
  assert.equal(due({ attempts: 4, result: { status: 'failed' } }), false);
  assert.equal(
    reportStatus([{ attempts: 4, result: { status: 'partial' } }]),
    'needs-attention',
  );
});

void test('weekly runner isolates source failures and resumes only incomplete sources', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'lyon-weekly-test-'));
  try {
    await mkdir(join(dir, 'scripts'), { recursive: true });
    await mkdir(join(dir, 'lib/events'), { recursive: true });
    for (const name of ['collect-weekly.mjs', 'collection-policy.mjs'])
      await copyFile(
        new URL(`../scripts/${name}`, import.meta.url),
        join(dir, 'scripts', name),
      );
    await writeFile(
      join(dir, 'scripts/source-network.mjs'),
      `
      import {existsSync} from 'node:fs';
      export async function sourceNetwork() { return {ready: !existsSync('offline'), message:'Fixture DNS unavailable'}; }
    `,
    );
    await writeFile(
      join(dir, 'lib/events/sources.ts'),
      `export const sources = [{id:'ok',enabled:true},{id:'partial',enabled:true},{id:'crash',enabled:true},{id:'disabled',enabled:false,status:'not integrated'}];`,
    );
    await writeFile(
      join(dir, 'scripts/collect.mjs'),
      `
      import {writeFile} from 'node:fs/promises';
      const id=process.argv.find(a=>a.startsWith('--source=')).slice(9);
      const retry=process.argv.includes('--resume');
      if(id==='crash'&&!retry) process.exit(1);
      const path=process.argv.find(a=>a.startsWith('--report=')).slice(9);
      await writeFile(path,JSON.stringify([{source:id,status:id==='partial'&&!retry?'partial':'success'}]));
    `,
    );
    const run = (...args: string[]) =>
      spawnSync(process.execPath, ['scripts/collect-weekly.mjs', ...args], {
        cwd: dir,
        encoding: 'utf8',
      });
    assert.equal(run('--retry-only').status, 0); // No accidental collection before the first weekly run.
    await writeFile(join(dir, 'offline'), '1');
    assert.equal(run().status, 1);
    const statePath = join(dir, 'work/weekly-collection/latest.json');
    let state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.sources.ok.attempts, 0);
    assert.equal(state.sources.ok.result.status, 'waiting-network');
    assert.equal(state.sources.ok.networkDeferrals, 1);
    assert.equal(state.status, 'retry-pending');
    assert.equal(run('--retry-only').status, 1);
    state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.sources.ok.networkDeferrals, 1); // DNS checks respect cooldown too.
    await rm(join(dir, 'offline'));
    for (const entry of Object.values(state.sources) as {
      nextRetryAt: string;
    }[])
      entry.nextRetryAt = '2000-01-01T00:00:00Z';
    await writeFile(statePath, JSON.stringify(state));
    assert.equal(run('--retry-only').status, 1);
    state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.status, 'retry-pending');
    assert.equal(state.sources.ok.result.status, 'success');
    assert.equal(state.sources.crash.result.status, 'failed');
    assert.equal(state.excludedSources[0].id, 'disabled');
    assert.equal(run('--retry-only').status, 1);
    state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.sources.partial.attempts, 1); // Cooldown respected.
    for (const entry of Object.values(state.sources) as {
      nextRetryAt: string;
    }[])
      entry.nextRetryAt = '2000-01-01T00:00:00Z';
    await writeFile(statePath, JSON.stringify(state));
    const resumed = run('--retry-only');
    assert.equal(resumed.status, 0, resumed.stderr);
    state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.status, 'complete');
    assert.equal(state.sources.ok.attempts, 1);
    assert.equal(state.sources.partial.attempts, 2);
    assert.equal(state.sources.crash.attempts, 2);
    // Simulate a parent interruption after the child wrote its fourth receipt.
    state.sources.crash.attempts = 4;
    state.sources.crash.result = { status: 'running' };
    await writeFile(
      join(dir, 'work/weekly-collection', `${state.id}-crash-4.json`),
      JSON.stringify([{ source: 'crash', status: 'success', count: 3 }]),
    );
    await writeFile(statePath, JSON.stringify(state));
    assert.equal(run('--retry-only').status, 0);
    state = JSON.parse(await readFile(statePath, 'utf8'));
    assert.equal(state.sources.crash.attempts, 4);
    assert.equal(state.sources.crash.result.count, 3);
    assert.ok(state.sources.crash.recoveredAt);
    assert.equal(state.status, 'complete');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

void test('server unavailability cannot prevent weekly campaign checkpoint creation', async () => {
  for (const name of [
    'welcome-to-lyon-collect.service',
    'welcome-to-lyon-collect-retry.service',
  ]) {
    const unit = await readFile(
      new URL(`../ops/systemd/${name}`, import.meta.url),
      'utf8',
    );
    assert.match(unit, /Wants=welcome-to-lyon-preview.service/);
    assert.doesNotMatch(unit, /Requires=welcome-to-lyon-preview.service/);
    assert.doesNotMatch(unit, /ExecStartPre=.*curl/);
  }
});
