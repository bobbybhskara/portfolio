/**
 * Sliding-window limit per visitor (IP): LIMIT messages per WINDOW.
 * In-memory only: each warm serverless instance keeps its own map, so the
 * limit is per instance and resets on cold starts. Good enough for a
 * portfolio; swap for Vercel KV / Upstash if it's ever abused.
 */
const LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export function rateLimit(id: string, now = Date.now()) {
  const recent = (hits.get(id) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(id, recent);
    return { ok: false as const, retryAfter: Math.ceil((recent[0] + WINDOW_MS - now) / 1000) };
  }
  recent.push(now);
  hits.set(id, recent);
  // Keep the map from growing forever on a long-lived instance
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return { ok: true as const, remaining: LIMIT - recent.length, at: now };
}

/** Gives a message back when it failed on our side (upstream busy or slow),
 * so the visitor's retry doesn't count twice. */
export function refund(id: string, at: number) {
  const list = hits.get(id);
  const i = list?.lastIndexOf(at) ?? -1;
  if (list && i >= 0) list.splice(i, 1);
}
