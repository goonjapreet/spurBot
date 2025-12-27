import OpenAI from 'openai';

import type { CacheClient } from '@backend/src/services/cache.js';
import type { ConversationStore } from '@backend/src/lib/store.js';

export interface GenerateReplyDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

export interface GenerateReplyInput {
  message: string;
  sessionId?: string;
}

export interface GenerateReplyResult {
  sessionId: string;
  reply: string;
}
