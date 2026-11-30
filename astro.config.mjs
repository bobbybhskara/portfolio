// @ts-check
import { defineConfig } from 'astro/config';

// Absolute URLs for share cards and the canonical link. On Vercel the
// production domain is provided at build time; SITE_URL overrides it (e.g.
// once a custom domain is added).
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : undefined);

export default defineConfig({
  site,
  output: 'static',
  devToolbar: { enabled: false },
});
