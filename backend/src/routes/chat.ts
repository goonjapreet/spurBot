import { Router } from 'express';
import OpenAI from 'openai';
import { CacheClient } from '@backend/src/services/cache.js';
import { ConversationStore } from '@backend/src/lib/store.js';
import { createMessageHandler } from '@backend/src/handlers/chat/create-message.js';

interface ChatRouterOptions {
  openai: OpenAI | null;
  store: ConversationStore;
  cache: CacheClient;
  model: string;
}

export function createChatRouter({ openai, store, cache, model }: ChatRouterOptions) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(store.listConversations(25));
  });

  router.get('/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const history = store.listMessages(sessionId, 100);
    if (!history.length) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    res.json({
      sessionId,
      messages: history,
    });
  });

  router.post('/message', createMessageHandler({ store, cache, openai, model }));

  return router;
}
