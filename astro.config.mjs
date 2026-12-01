// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// Absolute URLs for share cards and the canonical link. On Vercel the
// production domain is provided at build time; SITE_URL overrides it (e.g.
// once a custom domain is added).
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : undefined);

export default defineConfig({
  site,
  // Every page stays prerendered (static). Only /api/ask opts out with
  // `export const prerender = false` and runs as a Vercel function.
  output: 'static',
  adapter: vercel(),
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
