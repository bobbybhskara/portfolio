import { env } from '../env';
import { gemini } from './gemini';
import type { Provider } from './types';

/** LLM_PROVIDER picks one (default "gemini"). Register new adapters here. */
const providers: Record<string, Provider> = { gemini };

export function getProvider(): Provider {
  const name = (env('LLM_PROVIDER') ?? 'gemini').toLowerCase();
  const provider = providers[name];
  if (!provider) throw new Error(`Unknown LLM_PROVIDER "${name}"`);
  const missing = provider.requiredEnv.filter((k) => !env(k));
  if (missing.length) throw new Error(`Missing env: ${missing.join(', ')}`);
  return provider;
}

export * from './types';
