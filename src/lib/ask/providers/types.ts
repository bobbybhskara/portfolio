/** One message of the conversation, oldest first. */
export type ChatMessage = { role: 'user' | 'assistant'; text: string };

export type StreamRequest = {
  /** The whole knowledge file (rules + facts) */
  system: string;
  /** History plus the new question as the last user message */
  messages: ChatMessage[];
  maxOutputTokens: number;
  signal?: AbortSignal;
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

/** Upstream is busy or down (5xx / 429); the route answers 503. */
export class ProviderUnavailable extends Error {}
