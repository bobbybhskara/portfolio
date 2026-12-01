import knowledge from '../../data/ask-bob-knowledge.md?raw';

/**
 * The knowledge file is the whole system prompt: section 1 holds the rules
 * and voice, the rest are the only facts Ask Bob may use. The one line added
 * here is about format, not content (the chat renders plain text).
 */
export const systemPrompt = `${knowledge.trim()}

---

Format: plain text only. No markdown, headings, bold or bullet lists.`;
