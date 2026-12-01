// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import fs from 'node:fs';

// Absolute URLs for the canonical link, share cards and sitemap. Fixed to the
// custom domain so preview deployments also point at production.
const site = 'https://bobbybhaskara.dev';

// The old *.vercel.app address forwards permanently to the same path on the
// custom domain. Matched on the exact host, so preview deployments (their own
// *.vercel.app hosts) are untouched. The Vercel adapter ignores redirects in
// vercel.json, so the route is added to its build output once it's written.
const OLD_HOST = 'bobbybhaskara.vercel.app';
/** @type {import('astro').AstroIntegration} */
const redirectOldHost = {
  name: 'redirect-old-host',
  hooks: {
    'astro:build:done': ({ logger }) => {
      const file = new URL('./.vercel/output/config.json', import.meta.url);
      if (!fs.existsSync(file)) return; // not a Vercel build
      const config = JSON.parse(fs.readFileSync(file, 'utf8'));
      config.routes = [
        {
          src: '^/(.*)$',
          has: [{ type: 'host', value: OLD_HOST }],
          headers: { Location: `${site}/$1` },
          status: 308,
        },
        ...(config.routes ?? []).filter(
          (/** @type {{ has?: { value?: string }[] }} */ r) => !r.has?.some((h) => h.value === OLD_HOST),
        ),
      ];
      fs.writeFileSync(file, JSON.stringify(config, null, 2));
      logger.info(`${OLD_HOST} → ${site} (308)`);
    },
  },
};

export default defineConfig({
  site,
  // Every page stays prerendered (static). Only /api/ask opts out with
  // `export const prerender = false` and runs as a Vercel function.
  output: 'static',
  // /api/ask: up to 12s + 10s waiting for a first token (primary, then
  // fallback), then the answer streams. 60s covers that with room to spare and
  // is within the Hobby plan limit.
  adapter: vercel({ maxDuration: 60 }),
  integrations: [redirectOldHost],
  devToolbar: { enabled: false },
  // Ask Bob's server env, read at runtime via astro:env (never inlined)
  env: {
    schema: {
      LLM_PROVIDER: envField.string({ context: 'server', access: 'secret', optional: true }),
      GEMINI_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      GEMINI_MODEL: envField.string({ context: 'server', access: 'secret', optional: true }),
      GEMINI_FALLBACK_MODEL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
