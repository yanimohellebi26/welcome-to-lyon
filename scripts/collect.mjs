import { collectShotgunBrowser } from './shotgun-browser.mjs';
import { readFile, writeFile, rename } from 'node:fs/promises';
const reportPath = process.argv.find(arg => arg.startsWith('--report='))?.slice(9);
const outcomes = [];
async function record(result) {
  outcomes.push(result);
  if (reportPath) {
    await writeFile(`${reportPath}.tmp`, JSON.stringify(outcomes, null, 2));
    await rename(`${reportPath}.tmp`, reportPath);
  }
}
const origin = process.env.COLLECTOR_ORIGIN || 'http://localhost:3000';
let secret = process.env.COLLECTOR_SECRET;
if (!secret && new URL(origin).hostname === 'localhost') {
  const vars = await readFile(new URL('../.dev.vars', import.meta.url), 'utf8');
  secret = vars.match(/^COLLECTOR_SECRET=(.+)$/m)?.[1];
}
if (!secret) throw new Error('COLLECTOR_SECRET is required');
if (
  new URL(origin).protocol !== 'https:' &&
  !['localhost', '127.0.0.1'].includes(new URL(origin).hostname)
)
  throw new Error('Remote collectors require HTTPS');
const headers = { authorization: `Bearer ${secret}` };
const listing = await fetch(new URL('/api/collect', origin), {
  headers,
  signal: AbortSignal.timeout(15000),
});
if (!listing.ok)
  throw new Error(`Collector source listing failed: ${listing.status}`);
const { sources } = await listing.json();
const requested = process.argv
  .find((arg) => arg.startsWith('--source='))
  ?.slice(9);
if (requested && !sources.some((source) => source.id === requested))
  throw new Error('Unknown or disabled source');
for (const source of sources.filter(
  (source) => !requested || source.id === requested,
)) {
  if (
    source.transport === 'browser' &&
    !source.due &&
    !process.argv.includes('--force')
  ) {
    console.log(JSON.stringify({ source: source.id, status: 'not-due' }));
    continue;
  }
  const url = new URL('/api/collect', origin);
  url.searchParams.set('source', source.id);
  if (process.argv.includes('--force')) url.searchParams.set('force', '1');
  try {
    const batch =
      source.transport === 'browser'
        ? await collectShotgunBrowser({
            resume: process.argv.includes('--resume'),
          })
        : undefined;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...headers,
        ...(batch ? { 'content-type': 'application/json' } : {}),
      },
      body: batch ? JSON.stringify(batch) : undefined,
      signal: AbortSignal.timeout(180000),
    });
    const result = await response.json();
    console.log(JSON.stringify(result, null, 2));
    await record(response.ok ? (result.results?.find(r => r.source === source.id) ?? {source: source.id, status: 'failed', message: 'Missing source result'}) : {source: source.id, status: 'failed', message: `HTTP ${response.status}`});
    if (!response.ok || result.results?.some((r) => r.status === 'failed'))
      process.exitCode = 1;
  } catch (error) {
    await record({source: source.id, status: 'failed', message: error.message});
    console.error(
      JSON.stringify({
        source: source.id,
        status: 'failed',
        message: error.message,
      }),
    );
    process.exitCode = 1;
  }
}
