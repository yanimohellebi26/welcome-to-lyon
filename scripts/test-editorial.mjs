import {
  mkdtemp,
  readFile,
  writeFile,
  readdir,
  rm,
  cp,
} from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';

const root = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'lyon-editorial-'));
const wrangler = resolve('node_modules/wrangler/bin/wrangler.js');
const run = (args, options = {}) =>
  new Promise((accept, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: temp,
      stdio: 'inherit',
      ...options,
    });
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0 ? accept() : reject(new Error(`Command exited ${code}`)),
    );
  });
let server;
try {
  const config = JSON.parse(
    await readFile(resolve('dist/server/wrangler.json'), 'utf8'),
  );
  // Freeze the compiled files too: editor/test output changes must not reload
  // Wrangler in the middle of a POST against the disposable database.
  await cp(resolve('dist/server'), join(temp, 'server'), { recursive: true });
  await cp(resolve('dist/client'), join(temp, 'client'), { recursive: true });
  config.name = `lyon-editorial-test-${process.pid}`;
  process.env.MINIFLARE_REGISTRY_PATH = join(temp, 'registry');
  config.main = join(temp, 'server/index.js');
  config.assets.directory = join(temp, 'client');
  config.vars = {
    EDITOR_USER_IDS: 'editorial-test',
    COLLECTOR_SECRET: 'isolated-collector-test',
  };
  const configPath = join(temp, 'wrangler.json');
  await writeFile(configPath, JSON.stringify(config));
  const migrations = (await readdir(resolve('drizzle')))
    .filter((file) => file.endsWith('.sql'))
    .sort();
  const fixture = {
    id: 'f'.repeat(24),
    title: 'Source fixture',
    venue: 'Source venue',
    city: 'Lyon',
    start: '2099-10-01',
    end: null,
    precision: 'date',
    categories: ['student'],
    priceCents: null,
    currency: null,
    status: 'scheduled',
    sourceId: 'esn',
    sourceUrl: 'https://example.org/editorial-fixture',
    fetchedAt: '2026-09-21T00:00:00Z',
  };
  const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
  const payload = quote(JSON.stringify(fixture));
  const sql =
    (
      await Promise.all(
        migrations.map((file) => readFile(resolve('drizzle', file), 'utf8')),
      )
    ).join('\n') +
    `\nINSERT INTO events (id,source_id,source_url,title,start,precision,venue,city,payload,source_payload,publication,first_collected,last_fetched,last_changed) VALUES (${[fixture.id, fixture.sourceId, fixture.sourceUrl, fixture.title, fixture.start, fixture.precision, fixture.venue, fixture.city].map(quote).join(',')},${payload},${payload},'published',${[fixture.fetchedAt, fixture.fetchedAt, fixture.fetchedAt].map(quote).join(',')});`;
  await writeFile(join(temp, 'setup.sql'), sql);
  const reschedulingFixture = {
    ...fixture,
    fetchedAt: new Date(Date.now() - 86400000).toISOString(),
    id: 'e'.repeat(24),
    sourceId: 'shotgun',
    sourceUrl: 'https://shotgun.live/fr/events/isolated-fixture',
  };
  await writeFile(
    join(temp, 'setup.sql'),
    `\nINSERT INTO events (id,source_id,source_url,title,start,precision,venue,city,payload,source_payload,publication,first_collected,last_fetched,last_changed) VALUES (${[reschedulingFixture.id, reschedulingFixture.sourceId, reschedulingFixture.sourceUrl, reschedulingFixture.title, reschedulingFixture.start, reschedulingFixture.precision, reschedulingFixture.venue, reschedulingFixture.city, JSON.stringify(reschedulingFixture), JSON.stringify(reschedulingFixture), 'published', reschedulingFixture.fetchedAt, reschedulingFixture.fetchedAt, reschedulingFixture.fetchedAt].map(quote).join(',')});`,
    { flag: 'a' },
  );
  for (const [id, sourceId, priceCents] of [
    ['c', 'rayonne', null],
    ['d', 'ninkasi', 0],
  ]) {
    const duplicate = {
      ...fixture,
      id: id.repeat(24),
      title: 'Duplicate QA',
      sourceId,
      sourceUrl: `https://example.org/${sourceId}`,
      priceCents,
      currency: priceCents === null ? null : 'EUR',
    };
    await writeFile(
      join(temp, 'setup.sql'),
      `\nINSERT INTO events (id,source_id,source_url,title,start,precision,venue,city,payload,source_payload,publication,first_collected,last_fetched,last_changed) VALUES (${[duplicate.id, duplicate.sourceId, duplicate.sourceUrl, duplicate.title, duplicate.start, duplicate.precision, duplicate.venue, duplicate.city, JSON.stringify(duplicate), JSON.stringify(duplicate), 'published', duplicate.fetchedAt, duplicate.fetchedAt, duplicate.fetchedAt].map(quote).join(',')});`,
      { flag: 'a' },
    );
  }
  await run([
    wrangler,
    'd1',
    'execute',
    'DB',
    '--local',
    '--config',
    configPath,
    '--persist-to',
    join(temp, 'state'),
    '--file',
    join(temp, 'setup.sql'),
  ]);
  // Use Wrangler's test API with watching disabled. The CLI dev server may
  // reload the Worker while a POST is in progress, returning an unrelated 503.
  process.chdir(temp);
  try {
    const { unstable_dev } = await import('wrangler');
    server = await unstable_dev(config.main, {
      config: configPath,
      local: true,
      bundle: false,
      persistTo: join(temp, 'state'),
      ip: '127.0.0.1',
      port: 0,
      experimental: {
        watch: false,
        disableDevRegistry: true,
        testMode: true,
        disableExperimentalWarning: true,
      },
    });
  } finally {
    process.chdir(root);
  }
  const origin = `http://${server.address}:${server.port}`;
  const health = await fetch(`${origin}/api/events`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!health.ok) throw new Error('Isolated server did not become ready');
  await run(
    [
      resolve('node_modules/@playwright/test/cli.js'),
      'test',
      'editorial.spec.ts',
    ],
    {
      cwd: root,
      env: { ...process.env, E2E_ORIGIN: origin, EDITORIAL_ISOLATED: '1' },
    },
  );
} finally {
  if (server) await server.stop();
  await rm(temp, { recursive: true, force: true });
}
