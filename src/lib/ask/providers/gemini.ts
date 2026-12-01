import { env } from '../env';
import { ProviderUnavailable, type Provider, type StreamRequest } from './types';

/**
 * Google Gemini (Flash) over the REST streaming endpoint, no SDK.
 * GEMINI_MODEL overrides the model. If it's overloaded (429/5xx) or too slow
 * (no text within req.firstTokenMs[0]), the request is retried once on
 * GEMINI_FALLBACK_MODEL with its own first-token window. Each attempt is
 * logged with its model and time to first token, for the Vercel logs.
 */
const API = 'https://generativelanguage.googleapis.com/v1beta/models';

function body(req: StreamRequest, model: string) {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: req.system }] },
    contents: req.messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    generationConfig: {
      maxOutputTokens: req.maxOutputTokens,
      temperature: 0.4,
      // No hidden reasoning: thinking tokens count against the small output
      // budget (answers got cut off) and add seconds before the first word.
      // Flash takes a budget of 0; Flash-Lite only takes a level.
      thinkingConfig: /lite/.test(model) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 },
    },
  });
}

/** Resolves never; rejects when the signal aborts (dev-only slow provider). */
const stall = (signal: AbortSignal) =>
  new Promise<never>((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });

async function* streamModel(req: StreamRequest, model: string, key: string, signal: AbortSignal, slow: boolean) {
  if (slow) await stall(signal);
  const res = await fetch(`${API}/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: body(req, model),
    signal,
  });
  if (!res.ok || !res.body) {
    // Read the error only for the status; never echo upstream text to visitors
    await res.body?.cancel();
    if (res.status === 429 || res.status >= 500) throw new ProviderUnavailable(`${model} ${res.status}`);
    throw new Error(`${model} ${res.status}`);
  }

  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(chunk, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const data = JSON.parse(line.slice(5));
      const finish = data.candidates?.[0]?.finishReason;
      if (finish && finish !== 'STOP') console.warn(`[ask] ${model} finished: ${finish}`);
      for (const part of data.candidates?.[0]?.content?.parts ?? []) {
        if (part.text && !part.thought) yield part.text as string;
      }
    }
  }
}

class FirstTokenTimeout extends Error {}

export const gemini: Provider = {
  name: 'gemini',
  requiredEnv: ['GEMINI_API_KEY'],
  async *stream(req) {
    const key = env('GEMINI_API_KEY') as string;
    const models = [env('GEMINI_MODEL') ?? 'gemini-3.5-flash', env('GEMINI_FALLBACK_MODEL') ?? 'gemini-3.5-flash-lite'];
    for (const [i, model] of models.entries()) {
      const last = i === models.length - 1;
      const limit = req.firstTokenMs[i] ?? req.firstTokenMs.at(-1) ?? 10_000;
      const start = Date.now();
      // Aborts this attempt only if no text arrives in time; cleared on the first token
      const firstToken = new AbortController();
      const timer = setTimeout(() => firstToken.abort(new FirstTokenTimeout()), limit);
      const signal = req.signal ? AbortSignal.any([req.signal, firstToken.signal]) : firstToken.signal;
      let started = false;
      try {
        for await (const text of streamModel(req, model, key, signal, !!req.simulateSlow?.includes(i))) {
          if (!started) {
            started = true;
            clearTimeout(timer);
            console.log(`[ask] answered by ${model}${i ? ' (fallback)' : ''}, first token ${Date.now() - start}ms`);
          }
          yield text;
        }
        if (!started) throw new ProviderUnavailable(`${model} returned no text`);
        return;
      } catch (raw) {
        const err =
          firstToken.signal.aborted && !started
            ? new ProviderUnavailable(`${model} no first token in ${limit}ms`)
            : (raw as Error);
        // Once text has reached the visitor there's no switching models
        if (started || !(err instanceof ProviderUnavailable)) throw err;
        console.warn(`[ask] ${err.message}${last ? '' : `, falling back to ${models[i + 1]}`}`);
        if (last) throw err;
      } finally {
        clearTimeout(timer);
      }
    }
  },
};
