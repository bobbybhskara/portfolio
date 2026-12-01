import type { APIRoute } from 'astro';
import { getProvider, ProviderUnavailable, type ChatMessage } from '../../lib/ask/providers';
import { rateLimit } from '../../lib/ask/rateLimit';
import { systemPrompt } from '../../lib/ask/prompt';

/**
 * POST /api/ask — the only server-rendered route (a Vercel function).
 * Body: { question: string, history?: { role: 'user' | 'assistant', text }[] }
 * Success: 200 text/plain, streamed as it's generated.
 * Errors: JSON { error: code } with 400 / 413 / 429 / 503 / 500. The visitor-
 * facing copy for each code lives in content.ts (askBob.errors).
 */
export const prerender = false;

const MAX_INPUT = 500; // characters per question
const MAX_HISTORY = 6; // previous messages sent along (3 exchanges)
const MAX_HISTORY_TEXT = 1500; // characters per earlier message
const MAX_OUTPUT_TOKENS = 300;
const TIMEOUT_MS = 25_000;

const json = (status: number, data: Record<string, unknown>, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });

function visitorId(request: Request, ctx: { clientAddress: string }) {
  const fwd = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (fwd) return fwd;
  const real = request.headers.get('x-real-ip');
  if (real) return real;
  try {
    return ctx.clientAddress; // getter; throws where the adapter can't tell
  } catch {
    return 'unknown';
  }
}

function cleanHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const msgs = raw
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim() !== '',
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, MAX_HISTORY_TEXT) }));
  // The conversation has to open with the visitor
  while (msgs[0]?.role === 'assistant') msgs.shift();
  return msgs;
}

export const POST: APIRoute = async (ctx) => {
  const { request } = ctx;
  let payload: { question?: unknown; history?: unknown };
  try {
    payload = await request.json();
  } catch {
    return json(400, { error: 'bad_request' });
  }

  const question = typeof payload.question === 'string' ? payload.question.trim() : '';
  if (!question) return json(400, { error: 'empty' });
  if (question.length > MAX_INPUT) return json(413, { error: 'too_long', max: MAX_INPUT });

  const limit = rateLimit(visitorId(request, ctx));
  if (!limit.ok) {
    return json(429, { error: 'rate_limit' }, { 'retry-after': String(limit.retryAfter) });
  }

  let provider;
  try {
    provider = getProvider();
  } catch (err) {
    console.error('[ask] config:', (err as Error).message);
    return json(500, { error: 'server' });
  }

  const messages: ChatMessage[] = [
    ...cleanHistory(payload.history),
    { role: 'user', text: question },
  ];
  const iterator = provider.stream({
    system: systemPrompt,
    messages,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  // Wait for the first chunk so upstream failures still get a real status
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (err) {
    console.error('[ask] provider:', (err as Error).message);
    return json(err instanceof ProviderUnavailable ? 503 : 500, {
      error: err instanceof ProviderUnavailable ? 'busy' : 'server',
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        if (!first.done) {
          for (let r = await iterator.next(); !r.done; r = await iterator.next()) {
            controller.enqueue(encoder.encode(r.value));
          }
        }
        controller.close();
      } catch (err) {
        console.error('[ask] stream:', (err as Error).message);
        controller.error(err);
      }
    },
    cancel() {
      void iterator.return(undefined);
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-ratelimit-remaining': String(limit.remaining),
    },
  });
};

export const ALL: APIRoute = () => json(405, { error: 'method' }, { allow: 'POST' });
