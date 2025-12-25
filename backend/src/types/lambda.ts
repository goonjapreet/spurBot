export interface ErrorRecord<TData = unknown> {
  success: false;
  error_message: string;
  data?: TData;
  key?: string | number;
  sessionId?: string | null;
}

export interface SuccessRecord<TData = unknown> {
  success: true;
  data: TData;
  sessionId?: string | null;
}

export type HandlerRecord<TData = unknown> = SuccessRecord<TData> | ErrorRecord<TData>;

export type ErrorResponse<TData = unknown> = Array<ErrorRecord<TData>>;

export interface LambdaHandlerInput {
  body: string | null;
}
