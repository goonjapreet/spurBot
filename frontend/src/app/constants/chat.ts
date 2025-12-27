import type { ChatStatus } from '@app-types/chat';

declare const __API_BASE__: string;

export const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? __API_BASE__ ?? 'http://localhost:4000';

export const SESSION_STORAGE_KEY = 'spur-session-id';
export const MAX_MESSAGE_LENGTH = 1200;

export const STATUS_COPY: Record<ChatStatus, string> = {
  idle: 'Ready',
  sending: 'Agent is typing…',
  ready: 'Reply sent',
  error: 'Something went wrong',
};
