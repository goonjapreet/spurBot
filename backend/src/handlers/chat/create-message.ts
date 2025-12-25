import { Request, Response } from 'express';
import OpenAI from 'openai';
import { z } from 'zod';

import { ConversationStore, store } from '../../lib/store.js';
import {
  ChatGenerationError,
  MissingOpenAIClientError,
  generateReply,
  type GenerateReplyResult,
} from '../../models/chat/generate-reply.js';
import { CacheClient } from '../../services/cache.js';
import Sentry from '../../services/sentry.js';
import type { ErrorRecord, HandlerRecord, LambdaHandlerInput } from '../../types/lambda.js';
import { init, wrapper } from '../../utils/lambda.js';
import { schema } from '../../utils/schema.js';

interface CreateMessageHandlerDeps {
  store: ConversationStore;
  cache: CacheClient;
  openai: OpenAI | null;
  model: string;
}

type ChatInput = z.infer<typeof schema>;
type ChatRecord = HandlerRecord<GenerateReplyResult | ChatInput>;

const NOT_CONFIGURED_ERROR =
  'AI assistant is not configured yet. Please add an OPENAI_API_KEY and try again.';
const GENERIC_ERROR =
  'Spur could not reach the AI assistant right now. Your message was saved—please try again shortly.';

let lambdaDeps: CreateMessageHandlerDeps | null = null;

function getLambdaDeps(): CreateMessageHandlerDeps {
  if (lambdaDeps) {
    return lambdaDeps;
  }

  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';
  const cache = new CacheClient(process.env.REDIS_URL);
  const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

  lambdaDeps = {
    store,
    cache,
    openai,
    model,
  };

  if (!process.env.OPENAI_API_KEY) {
    console.warn(
      '[lambda] OPENAI_API_KEY is missing. Chat handler will return 503 until a key is provided.',
    );
  }

  return lambdaDeps;
}

function formatErrorRecord(
  error: unknown,
  fallbackSessionId: string | null,
): ErrorRecord<GenerateReplyResult | ChatInput> {
  if (error instanceof MissingOpenAIClientError) {
    return {
      success: false,
      error_message: NOT_CONFIGURED_ERROR,
      sessionId: error.sessionId ?? fallbackSessionId ?? null,
    };
  }

  if (error instanceof ChatGenerationError) {
    console.error('[chat] handler error', error);
    return {
      success: false,
      error_message: GENERIC_ERROR,
      sessionId: error.sessionId ?? fallbackSessionId ?? null,
    };
  }

  console.error('[chat] handler error', error);
  return {
    success: false,
    error_message: GENERIC_ERROR,
    sessionId: fallbackSessionId,
  };
}

async function submitMessage(
  payload: ChatInput,
  deps: CreateMessageHandlerDeps,
): Promise<GenerateReplyResult> {
  return generateReply(payload, deps);
}

function respondWithError(res: Response, record: ErrorRecord) {
  const status = record.error_message === NOT_CONFIGURED_ERROR ? 503 : 502;
  return res.status(status).json({
    error: record.error_message,
    sessionId: record.sessionId ?? null,
  });
}

export function createMessageHandler(deps: CreateMessageHandlerDeps) {
  return async function expressHandler(req: Request, res: Response) {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error:
          parsed.error.flatten().fieldErrors?.message?.[0] ?? 'Invalid payload.',
      });
    }

    try {
      const result = await submitMessage(parsed.data, deps);
      return res.json(result);
    } catch (error) {
      const record = formatErrorRecord(error, parsed.data.sessionId ?? null);
      return respondWithError(res, record);
    }
  };
}

export async function handler({ body }: LambdaHandlerInput): Promise<ChatRecord[]> {
  const { data, errors } = await init({ schema, body, key: '.' });
  const response: ChatRecord[] = [...(errors ?? [])];

  if (!data) {
    return response;
  }

  try {
    const deps = getLambdaDeps();
    const result = await submitMessage(data, deps);
    response.push({
      success: true,
      data: result,
      sessionId: result.sessionId,
    });
  } catch (error) {
    response.push(formatErrorRecord(error, data.sessionId ?? null));
  }

  return response;
}

export const main = Sentry.AWSLambda.wrapHandler(async (event) =>
  wrapper(event, handler, 'spur_chat_create_message'),
);

export default main;
