import { API_BASE } from '@constants/chat';
import type { ConversationResponse, SendMessagePayload } from '@app-types/chat';

type ChatReplyResponse = {
  sessionId: string;
  reply: string;
};

export async function fetchConversation(sessionId: string): Promise<ConversationResponse> {
  const response = await fetch(`${API_BASE}/chat/${sessionId}`);
  if (!response.ok) {
    throw new Error(response.status === 404 ? 'Conversation not found.' : 'Unable to fetch history.');
  }

  return response.json();
}

export async function sendMessageRequest(payload: SendMessagePayload): Promise<ChatReplyResponse> {
  const response = await fetch(`${API_BASE}/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result?.error ?? 'Unable to send message.');
  }

  return result;
}
