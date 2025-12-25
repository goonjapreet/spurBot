import OpenAI from 'openai';
import { CacheClient } from '../../services/cache.js';
import { ConversationStore, MessageRecord } from '../../lib/store.js';
import { systemPrompt } from './constants.js';

export class MissingOpenAIClientError extends Error {
  sessionId: string;

  constructor(sessionId: string) {
    super('AI assistant is not configured.');
    this.sessionId = sessionId;
  }
}

export class ChatGenerationError extends Error {
  sessionId: string;

  constructor(sessionId: string, cause?: unknown) {
    super('Failed to generate AI reply.');
    this.sessionId = sessionId;
    if (cause instanceof Error && cause.stack) {
      this.stack = cause.stack;
    }
  }
}

interface GenerateReplyDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

interface GenerateReplyInput {
  message: string;
  sessionId?: string;
}

export interface GenerateReplyResult {
  sessionId: string;
  reply: string;
}

async function callOpenAI(
  openai: OpenAI,
  model: string,
  history: MessageRecord[],
): Promise<string> {
  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...history.map((entry) => ({
      role: entry.role as 'user' | 'assistant' | 'system',
      content: entry.content,
    })),
  ];

  const completion = await openai.chat.completions.create({
    model,
    messages,
    temperature: 0.4,
    max_tokens: 350,
  });

  const reply = completion?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('LLM response was empty');
  }

  return reply;
}

export async function generateReply(
  { message, sessionId }: GenerateReplyInput,
  { store, cache, openai, model }: GenerateReplyDeps,
): Promise<GenerateReplyResult> {
  const conversationId = store.ensureConversation(sessionId);
  const sanitized = message.trim();

  store.appendMessage(conversationId, 'user', sanitized);

  if (!openai) {
    throw new MissingOpenAIClientError(conversationId);
  }

  const history = store.listMessages(conversationId);
  const cacheKey = `chat:${conversationId}:${history.length}:${sanitized}`;

  try {
    let reply = await cache.get(cacheKey);
    if (!reply) {
      reply = await callOpenAI(openai, model, history);
      await cache.set(cacheKey, reply);
    }

    store.appendMessage(conversationId, 'assistant', reply);

    return {
      sessionId: conversationId,
      reply,
    };
  } catch (error) {
    throw new ChatGenerationError(conversationId, error);
  }
}
