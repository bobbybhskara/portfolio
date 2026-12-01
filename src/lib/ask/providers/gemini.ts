import { env } from '../env';
import { ProviderUnavailable, type Provider, type StreamRequest } from './types';

/**
 * Google Gemini (Flash) over the REST streaming endpoint, no SDK.
 * GEMINI_MODEL overrides the model. When it's overloaded (503/429/5xx before
 * any text), the request is retried once on GEMINI_FALLBACK_MODEL.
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

async function* streamModel(req: StreamRequest, model: string, key: string) {
  const res = await fetch(`${API}/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: body(req, model),
    signal: req.signal,
  });
  if (!res.ok || !res.body) {
    // Read the error only for the status; never echo upstream text to visitors
    await res.body?.cancel();
    if (res.status === 429 || res.status >= 500) throw new ProviderUnavailable(`gemini ${res.status}`);
    throw new Error(`gemini ${res.status}`);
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
      if (finish && finish !== 'STOP') console.warn(`[ask] gemini ${model} finished: ${finish}`);
      for (const part of data.candidates?.[0]?.content?.parts ?? []) {
        if (part.text && !part.thought) yield part.text as string;
      }
    }
  }
}

export const gemini: Provider = {
  name: 'gemini',
  requiredEnv: ['GEMINI_API_KEY'],
  async *stream(req) {
    const key = env('GEMINI_API_KEY') as string;
    const models = [env('GEMINI_MODEL') ?? 'gemini-3.5-flash', env('GEMINI_FALLBACK_MODEL') ?? 'gemini-3.5-flash-lite'];
    for (const [i, model] of models.entries()) {
      let started = false;
      try {
        for await (const text of streamModel(req, model, key)) {
          started = true;
          yield text;
        }
        return;
      } catch (err) {
        // Fall back only if nothing reached the visitor yet
        if (started || i === models.length - 1 || !(err instanceof ProviderUnavailable)) throw err;
      }
    }
  },
};
