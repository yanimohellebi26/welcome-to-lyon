// Public read-only site (Vercel). The Cloudflare version uses vite.config.ts.
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/postcss';
import { nitro } from 'nitro/vite';
import vinext from 'vinext';
import { defineConfig } from 'vite';
import { readOnly } from './demo/read-only.ts';

const packages = resolve(import.meta.dirname, 'node_modules');

export default defineConfig({
  // With Nitro, Vite does not find the stylesheet entry of these packages.
  resolve: {
    alias: [
      {
        find: /^tailwindcss$/,
        replacement: `${packages}/tailwindcss/index.css`,
      },
      {
        find: /^tw-animate-css$/,
        replacement: `${packages}/tw-animate-css/dist/tw-animate.css`,
      },
      {
        find: /^shadcn\/tailwind\.css$/,
        replacement: `${packages}/shadcn/dist/tailwind.css`,
      },
    ],
  },
  // Rolldown otherwise folds vinext's navigation module into the entry chunk and
  // breaks its dynamic import: links and form navigation then fail in the browser.
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'navigation',
                  test: /vinext[\\/]dist[\\/]shims[\\/]navigation\.js/,
                  priority: 10,
                },
              ],
            },
          },
        },
      },
    },
  },
  css: { postcss: { plugins: [tailwindcss()] } },
  plugins: [
    readOnly(),
    vinext(),
    // Paris: the readers are in Lyon, the default region is in the United States.
    nitro({ vercel: { functions: { regions: ['cdg1'] } } }),
  ],
});
