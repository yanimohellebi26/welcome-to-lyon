import { lookup } from 'node:dns/promises';

// A local machine may wake before DNS is ready. Do not spend a source's
// collection budget on a failure we can identify before starting its process.
/** @param {string} url
 * @param {{resolve?: (host: string) => Promise<unknown>, timeoutMs?: number}} [options]
 */
export async function sourceNetwork(
  url,
  { resolve = lookup, timeoutMs = 8000 } = {},
) {
  const host = new URL(url).hostname;
  let timer;
  try {
    await Promise.race([
      resolve(host),
      new Promise((_, reject) => {
        timer = setTimeout(
          () =>
            reject(
              Object.assign(new Error('DNS timeout'), { code: 'DNS_TIMEOUT' }),
            ),
          timeoutMs,
        );
      }),
    ]);
    return { ready: true, host, checkedAt: new Date().toISOString() };
  } catch (error) {
    return {
      ready: false,
      host,
      checkedAt: new Date().toISOString(),
      message: `DNS unavailable for ${host}: ${typeof error?.code === 'string' ? error.code : 'LOOKUP_FAILED'}`,
    };
  } finally {
    clearTimeout(timer);
  }
}
