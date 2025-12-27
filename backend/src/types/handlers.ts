import OpenAI from 'openai';
import { z } from 'zod';

import type { ConversationStore } from '@backend/src/lib/store.js';
import type { CacheClient } from '@backend/src/services/cache.js';
import type { GenerateReplyResult } from '@backend/src/types/chat.js';
import type { HandlerRecord } from '@backend/src/types/lambda.js';
import { schema } from '@backend/src/utils/schema.js';

export interface CreateMessageHandlerDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

export type ChatInput = z.infer<typeof schema>;
export type ChatRecord = HandlerRecord<GenerateReplyResult | ChatInput>;
