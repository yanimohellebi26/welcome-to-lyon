import { recordBrowserOutcome } from '../lib/events/browser-budget.ts';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  mkdtemp,
  rm,
  mkdir,
  readFile,
  writeFile,
  stat,
  rename,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  shotgunLinks,
  shotgunFacts,
  validateShotgunDocument,
} from '../lib/events/shotgun.ts';
const run = promisify(execFile);
// Fresh isolated public browsing: no user profile, credentials, proxies or CAPTCHA solving.
export async function collectShotgunBrowser({ resume = false } = {}) {
  const profile = await mkdtemp(join(tmpdir(), 'welcome-lyon-shotgun-'));
  const binary = process.env.COLLECTOR_CHROME || '/usr/bin/google-chrome';
  // Persist resumable metadata across restarts; work/ is ignored by Git.
  const cache = fileURLToPath(new URL('../work/shotgun-cache/', import.meta.url));
  await mkdir(cache, { recursive: true });
  const retryPath = join(cache, 'retry-after.json');
  let retryAfter = {};
  try {
    retryAfter = JSON.parse(await readFile(retryPath, 'utf8'));
  } catch {}
  if (
    !retryAfter ||
    typeof retryAfter !== 'object' ||
    Array.isArray(retryAfter)
  )
    retryAfter = {};
  const budget = { consecutiveAccessFailures: 0, failures: 0 };
  let lastNetworkAt = 0;
  let staleDiscovery = false;
  const read = async (url) => {
    const path = join(
      cache,
      createHash('sha256').update(url).digest('hex') + '.html',
    );
    // Short-lived public page cache makes interrupted runs resumable. A cached
    // observation keeps its original timestamp; it is never labelled fresh.
    const detail = url.includes('/fr/events/');
    const lifetime = detail || resume ? 48 * 3600000 : 3600000;
    try {
      const metadata = await stat(path);
      if (Date.now() - metadata.mtimeMs < lifetime) {
        const html = await readFile(path, 'utf8');
        validateShotgunDocument(html, url);
        if (!detail && Date.now() - metadata.mtimeMs >= 3600000)
          staleDiscovery = true;
        return { html, observedAt: metadata.mtime.toISOString(), cached: true };
      }
    } catch {}
    const delay = 1800 - (Date.now() - lastNetworkAt);
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    const { stdout } = await run(
      binary,
      [
        '--headless',
        '--disable-gpu',
        `--user-data-dir=${profile}`,
        '--dump-dom',
        url,
      ],
      { timeout: 45000, maxBuffer: 8_000_000 },
    );
    lastNetworkAt = Date.now();
    if (
      /Vercel Security Checkpoint|cf-chl-|Just a moment\.\.\.|ERR_TOO_MANY_REQUESTS/i.test(
        stdout,
      )
    )
      throw new Error(
        `Shotgun checkpoint or rate limit: browser collection stopped at ${url}`,
      );
    validateShotgunDocument(stdout, url);
    await writeFile(`${path}.${process.pid}.tmp`, stdout);
    await rename(`${path}.${process.pid}.tmp`, path);
    return { html: stdout, observedAt: new Date().toISOString() };
  };
  const urls = new Set(),
    seen = new Set(),
    events = [],
    failedDetails = [];
  let page = 'https://shotgun.live/fr/cities/lyon',
    pages = 0;
  let blocked = false;
  try {
    while (page && seen.size < 40) {
      if (seen.has(page)) throw new Error('Shotgun pagination cycle');
      seen.add(page);
      console.log(
        JSON.stringify({ source: 'shotgun', phase: 'listing', page }),
      );
      const { html } = await read(page);
      pages++;
      const parsed = shotgunLinks(html, page);
      if (!parsed.events.length)
        throw new Error('Shotgun listing has no event links');
      parsed.events.forEach((url) => urls.add(url));
      page = parsed.next;
    }
    console.log(
      JSON.stringify({
        source: 'shotgun',
        phase: 'discovered',
        urls: urls.size,
        listingPages: pages,
      }),
    );
    // International/student events first, then the remainder of the public programme.
    const ordered = [...urls].sort(
      (a, b) =>
        Number(/erasmus|student|international/i.test(b)) -
        Number(/erasmus|student|international/i.test(a)),
    );
    for (const url of ordered.slice(0, 550)) {
      if (typeof retryAfter[url] === 'number' && retryAfter[url] > Date.now()) {
        failedDetails.push(url);
        continue;
      }
      try {
        const document = await read(url);
        const facts = shotgunFacts(document.html, url).map((event) => ({
          ...event,
          observedAt: document.observedAt,
        }));
        pages++;
        recordBrowserOutcome(budget, document.cached ? 'cached' : 'success');
        delete retryAfter[url];
        if (!facts.length) failedDetails.push(url);
        events.push(...facts);
      } catch (error) {
        failedDetails.push(url);
        if (/checkpoint|rate limit/.test(error.message)) {
          retryAfter[url] = Date.now() + 30 * 60000;
          console.log(
            JSON.stringify({
              source: 'shotgun',
              phase: 'deferred',
              url,
              retryMinutes: 30,
            }),
          );
          if (recordBrowserOutcome(budget, 'access-failure')) {
            blocked = true;
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 10000));
        } else if (recordBrowserOutcome(budget, 'failure')) {
          blocked = true;
          break;
        }
      }

      if ((events.length + failedDetails.length) % 20 === 0)
        console.log(
          JSON.stringify({
            source: 'shotgun',
            phase: 'details',
            extracted: events.length,
            failed: failedDetails.length,
            total: urls.size,
          }),
        );
    }
    await writeFile(
      `${retryPath}.${process.pid}.tmp`,
      JSON.stringify(retryAfter),
    );
    await rename(`${retryPath}.${process.pid}.tmp`, retryPath);
    return {
      events,
      pages,
      truncated: staleDiscovery || blocked || !!page || urls.size > 550,
      failedDetails,
    };
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}
