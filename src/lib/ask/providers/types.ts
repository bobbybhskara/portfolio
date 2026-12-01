/** One message of the conversation, oldest first. */
export type ChatMessage = { role: 'user' | 'assistant'; text: string };

export type StreamRequest = {
  /** The whole knowledge file (rules + facts) */
  system: string;
  /** History plus the new question as the last user message */
  messages: ChatMessage[];
  maxOutputTokens: number;
  /**
   * How long each attempt may take to produce its first text, in ms: [primary,
   * fallback]. Once text is flowing there's no cap (the function's maxDuration
   * is the backstop). A miss counts as "unavailable" and moves to the next.
   */
  firstTokenMs: number[];
  /** Aborts everything (e.g. the visitor went away) */
  signal?: AbortSignal;
  /** Dev only: attempt indexes to stall on purpose, to test timeouts */
  simulateSlow?: number[];
};

/**
 * A provider turns a request into a stream of text chunks. Adding a new one
 * (anthropic, openai, …) = one file exporting this shape + one line in
 * providers/index.ts.
 */
export type Provider = {
  name: string;
  /** Env vars it needs; checked before the first request */
  requiredEnv: string[];
  stream(req: StreamRequest): AsyncGenerator<string>;
};

/** Upstream is busy, down or too slow (5xx / 429 / no first token in time);
 * the route answers 503. */
export class ProviderUnavailable extends Error {}
