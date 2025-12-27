export type MessageRole = 'user' | 'assistant' | 'system';

export type Message = {
  id: number;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type ChatStatus = 'idle' | 'sending' | 'ready' | 'error';

export type ConversationResponse = {
  sessionId: string;
  messages: Message[];
};

export type SendMessagePayload = {
  message: string;
  sessionId?: string;
};
