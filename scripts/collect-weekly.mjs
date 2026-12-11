import {
  mkdir,
  readFile,
  writeFile,
  rename,
  open,
  copyFile,
} from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sources } from '../lib/events/sources.ts';
import {
  due,
  completed,
  reportStatus,
  RETRY_MS,
} from './collection-policy.mjs';
import { sourceNetwork } from './source-network.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = new URL('../work/weekly-collection/', import.meta.url);
await mkdir(directory, { recursive: true });
const stateFile = new URL('latest.json', directory);
const retryOnly = process.argv.includes('--retry-only');
let state;
try {
  state = JSON.parse(await readFile(stateFile, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
if (process.argv.includes('--status')) {
  console.log(
    JSON.stringify(
      state ?? { status: 'not-started', schedule: 'Monday 20:00 Europe/Paris' },
      null,
      2,
    ),
  );
  process.exit(0);
}
// flock in both systemd services holds one shared OS lock for this entire process.
if (!retryOnly) {
  if (state) await copyFile(stateFile, new URL(`${state.id}.json`, directory));
  state = {
    id: new Date().toISOString().replaceAll(':', '-'),
    startedAt: new Date().toISOString(),
    status: 'running',
    excludedSources: sources
      .filter((s) => !s.enabled)
      .map((s) => ({ id: s.id, reason: s.status })),
    sources: Object.fromEntries(
      sources.filter((s) => s.enabled).map((s) => [s.id, { attempts: 0 }]),
    ),
  };
}
if (!state) {
  console.log('No pending collection.');
  process.exit(0);
}
async function save() {
  state.updatedAt = new Date().toISOString();
  await writeFile(
    new URL('latest.json.tmp', directory),
    JSON.stringify(state, null, 2),
  );
  await rename(new URL('latest.json.tmp', directory), stateFile);
}
await save();
for (const [id, entry] of Object.entries(state.sources)) {
  // The child may have saved an import receipt just before the parent stopped.
  // Recover it before checking attempt limits, including the fourth attempt.
  if (entry.result?.status === 'running' && entry.attempts > 0) {
    const receipt = new URL(
      `${state.id}-${id}-${entry.attempts}.json`,
      directory,
    );
    try {
      const results = JSON.parse(await readFile(receipt, 'utf8'));
      const result = results.find((r) => r.source === id);
      if (result) {
        entry.result = result;
        entry.recoveredAt = new Date().toISOString();
        await save();
      }
    } catch (error) {
      if (error.code !== 'ENOENT')
        console.error(`Unreadable receipt for ${id}: ${error.message}`);
    }
  }
  if (!due(entry)) continue;
  const source = sources.find((s) => s.id === id && s.enabled);
  if (!source) {
    entry.result = { status: 'failed', message: 'Source no longer enabled' };
    entry.attempts = 4;
    await save();
    continue;
  }
  entry.network = await sourceNetwork(source.url);
  if (!entry.network.ready) {
    if (entry.result && entry.result.status !== 'waiting-network')
      entry.lastCollectionResult = entry.result;
    entry.result = {
      source: id,
      status: 'waiting-network',
      message: entry.network.message,
    };
    entry.networkDeferrals = (entry.networkDeferrals ?? 0) + 1;
    entry.nextRetryAt = new Date(Date.now() + RETRY_MS).toISOString();
    await save();
    console.log(
      JSON.stringify({ source: id, attempts: entry.attempts, ...entry.result }),
    );
    continue;
  }
  entry.attempts++;
  entry.lastStartedAt = new Date().toISOString();
  entry.nextRetryAt = new Date(Date.now() + RETRY_MS).toISOString();
  entry.result = { status: 'running' };
  state.status = 'running';
  await save(); // A crash consumes an attempt and remains visible/recoverable.
  const resultFile = new URL(
    `${state.id}-${id}-${entry.attempts}.json`,
    directory,
  );
  const log = await open(
    new URL(`${state.id}-${id}-${entry.attempts}.log`, directory),
    'a',
  );
  try {
    const code = await new Promise((resolve, reject) => {
      const child = spawn(
        process.execPath,
        [
          'scripts/collect.mjs',
          `--source=${id}`,
          '--force',
          ...(entry.attempts > 1 ? ['--resume'] : []),
          `--report=${fileURLToPath(resultFile)}`,
        ],
        {
          cwd: root,
          stdio: ['ignore', log.fd, log.fd],
          timeout: 45 * 60 * 1000,
          killSignal: 'SIGKILL',
        },
      );
      child.on('error', reject);
      child.on('exit', resolve);
    });
    const results = JSON.parse(await readFile(resultFile, 'utf8'));
    entry.result = results.find((r) => r.source === id) ?? {
      status: 'failed',
      message: 'Missing result',
    };
    if (code !== 0 && completed(entry.result))
      entry.result = { status: 'failed', message: `Process exit ${code}` };
  } catch (error) {
    entry.result = { status: 'failed', message: error.message };
  } finally {
    await log.close();
  }
  entry.finishedAt = new Date().toISOString();
  entry.nextRetryAt = new Date(Date.now() + RETRY_MS).toISOString();
  await save();
  console.log(
    JSON.stringify({ source: id, attempt: entry.attempts, ...entry.result }),
  );
}
state.status = reportStatus(Object.values(state.sources));
await save();
console.log(
  JSON.stringify({ status: state.status, report: fileURLToPath(stateFile) }),
);
if (state.status !== 'complete') process.exitCode = 1;
