import { z, ZodError } from 'zod';

import type { ErrorRecord, ErrorResponse, LambdaHandlerInput } from '@backend/src/types/lambda.ts';

interface InitOptions<TSchema extends z.ZodTypeAny> {
  schema: TSchema;
  body: string | null;
  key?: string;
}

interface InitResult<TData> {
  data?: TData;
  errors?: ErrorResponse<TData>;
}

const RESPONSE_HEADERS = { 'Content-Type': 'application/json' };

const DEFAULT_KEY = '.';

function parseBody(payload: string | null): unknown {
  if (!payload) {
    return {};
  }
  return JSON.parse(payload);
}

function getByPath(source: unknown, key: string): unknown {
  if (!source || key === DEFAULT_KEY) {
    return source;
  }

  return key.split('.').reduce<unknown>((acc, segment) => {
    if (acc === undefined || acc === null || typeof acc !== 'object') {
      return undefined;
    }
    return (acc as Record<string, unknown>)[segment];
  }, source);
}

function formatZodErrors(issueList: ZodError['issues'], input: unknown): ErrorResponse {
  return issueList.map<ErrorRecord>((issue) => ({
    success: false,
    error_message: issue.message,
    data: input,
    key: issue.path.at(-1),
  }));
}

export async function init<TSchema extends z.ZodTypeAny>({ schema, body, key }: InitOptions<TSchema>): Promise<InitResult<z.infer<TSchema>>> {
  const parsedBody = parseBody(body);
  const targetKey = key ?? DEFAULT_KEY;
  const input = targetKey === DEFAULT_KEY ? parsedBody : getByPath(parsedBody, targetKey);

  if (input === undefined || input === null) {
    throw new Error(`Invalid input key "${targetKey}"`);
  }

  const result = schema.safeParse(input);
  if (!result.success) {
    return {
      errors: formatZodErrors(result.error.issues, input),
    };
  }

  return {
    data: result.data,
  };
}

interface ApiGatewayEvent {
  body: string | null;
}

type LambdaHandler<TResponse> = (input: LambdaHandlerInput) => Promise<TResponse>;

interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export async function wrapper<TResponse>(
  event: ApiGatewayEvent,
  handler: LambdaHandler<TResponse>,
  operationName?: string,
): Promise<LambdaResponse> {
  try {
    const response = await handler({ body: event.body ?? null });
    return {
      statusCode: 200,
      headers: RESPONSE_HEADERS,
      body: JSON.stringify(response),
    };
  } catch (error) {
    console.error(`[lambda:${operationName ?? 'handler'}] unhandled error`, error);
    return {
      statusCode: 502,
      headers: RESPONSE_HEADERS,
      body: JSON.stringify({
        error: 'Handler failed unexpectedly.',
      }),
    };
  }
}
