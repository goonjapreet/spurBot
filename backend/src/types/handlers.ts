import OpenAI from 'openai';
import { z } from 'zod';

import type { ConversationStore } from '@backend/src/lib/store.ts';
import type { CacheClient } from '@backend/src/services/cache.ts';
import type { GenerateReplyResult } from '@backend/src/types/chat.ts';
import type { HandlerRecord } from '@backend/src/types/lambda.ts';
import { schema } from '@backend/src/utils/schema.ts';

export interface CreateMessageHandlerDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

export type ChatInput = z.infer<typeof schema>;
export type ChatRecord = HandlerRecord<GenerateReplyResult | ChatInput>;
