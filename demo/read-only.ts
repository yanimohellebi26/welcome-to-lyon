import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const root = resolve(import.meta.dirname, '..');
const swaps: Record<string, string> = {
  'lib/events/repository.ts': 'demo/repository.ts',
  'lib/events/sources.ts': 'demo/sources.ts',
  'components/lyon/correction-report.tsx': 'demo/correction-report.tsx',
};
const closed = /^app\/(editor|api\/(editor|collect|reports))\//;

/** Swaps the database for the snapshot and answers 404 on every writing or private route. */
export function readOnly(): Plugin {
  return {
    name: 'welcome-to-lyon:read-only',
    enforce: 'pre',
    async resolveId(id, importer, options) {
      const found = await this.resolve(id, importer, {
        ...options,
        skipSelf: true,
      });
      const path = found?.id.split('?')[0];
      if (!path?.startsWith(root)) return null;
      const swap = swaps[path.slice(root.length + 1)];
      // demo/sources.ts filters the original list, so it keeps access to it.
      if (!swap || importer?.startsWith(`${root}/demo/`)) return null;
      return resolve(root, swap);
    },
    load(id) {
      const path = id.split('?')[0];
      if (!path.startsWith(root)) return null;
      if (!closed.test(path.slice(root.length + 1))) return null;
      return path.endsWith('route.ts')
        ? `const gone = () => new Response('Not found', { status: 404 });
           export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };`
        : `import { notFound } from 'next/navigation';
           export const dynamic = 'force-dynamic';
           export default function Closed() { notFound(); }`;
    },
  };
}
