import { Request, Response } from 'express';
import { CacheClient } from '../../services/cache.js';
import { ConversationStore } from '../../lib/store.js';
import {
  MissingOpenAIClientError,
  ChatGenerationError,
  generateReply,
} from '../../models/chat/generate-reply.js';
import OpenAI from 'openai';

import { schema } from '../../utils/schema.js';
interface CreateMessageHandlerDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

export function createMessageHandler(deps: CreateMessageHandlerDeps) {
  return async function handler(req: Request, res: Response) {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.flatten().fieldErrors?.message?.[0] ?? 'Invalid payload.',
      });
    }

    try {
      const result = await generateReply(parsed.data, deps);
      return res.json(result);
    } catch (error) {
      if (error instanceof MissingOpenAIClientError) {
        return res.status(503).json({
          error:
            'AI assistant is not configured yet. Please add an OPENAI_API_KEY and try again.',
          sessionId: error.sessionId,
        });
      }

      if (error instanceof ChatGenerationError) {
        console.error('[chat] handler error', error);
        return res.status(502).json({
          error:
            'Spur could not reach the AI assistant right now. Your message was saved—please try again shortly.',
          sessionId: error.sessionId,
        });
      }

      console.error('[chat] handler error', error);
      return res.status(502).json({
        error:
          'Spur could not reach the AI assistant right now. Your message was saved—please try again shortly.',
        sessionId: parsed.data.sessionId ?? null,
      });
    }
  };
}
