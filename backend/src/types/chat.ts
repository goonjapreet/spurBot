import OpenAI from 'openai';

import type { CacheClient } from '@backend/src/services/cache.ts';
import type { ConversationStore } from '@backend/src/lib/store.ts';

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
