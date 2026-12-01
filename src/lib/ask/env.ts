import { getSecret } from 'astro:env/server';

/**
 * Server env, read at request time (never inlined into the bundle). In dev it
 * comes from .env; on Vercel from the project's environment variables.
 */
export const env = (name: string): string | undefined => getSecret(name) || undefined;
