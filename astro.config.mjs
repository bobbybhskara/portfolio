// @ts-check
import { defineConfig } from 'astro/config';

// `site` gets set in Phase 5 once the Vercel URL is known.
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
});
