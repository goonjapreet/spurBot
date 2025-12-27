import { FormEvent, KeyboardEvent, useCallback, useEffect, useMemo, useState } from 'react';

import { MAX_MESSAGE_LENGTH } from '@constants/chat';
import type { ChatStatus, Message } from '@app-types/chat';
import { fetchConversation, sendMessageRequest } from '@utils/api';
import { clearSessionId, loadSessionId, saveSessionId } from '@utils/storage';

export function useChatSession() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const characterCount = useMemo(() => input.trim().length, [input]);

  const loadHistory = useCallback(async (targetSessionId: string) => {
    try {
      const payload = await fetchConversation(targetSessionId);
      setSessionId(payload.sessionId);
      setMessages(payload.messages);
      saveSessionId(payload.sessionId);
      setError(null);
    } catch (historyError) {
      if (historyError instanceof Error && historyError.message === 'Conversation not found.') {
        clearSessionId();
        setSessionId(null);
        setMessages([]);
        return;
      }
      console.error(historyError);
      setError('Unable to load your conversation history. Start a new chat anytime.');
    }
  }, []);

  useEffect(() => {
    const storedId = loadSessionId();
    if (storedId) {
      void loadHistory(storedId);
    }
  }, [loadHistory]);

  const startNewConversation = useCallback(() => {
    clearSessionId();
    setSessionId(null);
    setMessages([]);
    setInput('');
    setStatus('idle');
    setError(null);
  }, []);

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Messages are limited to ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setIsSending(true);
    setStatus('sending');
    setError(null);

    try {
      const { sessionId: nextSessionId } = await sendMessageRequest({
        message: trimmed,
        sessionId: sessionId ?? undefined,
      });

      setSessionId(nextSessionId);
      saveSessionId(nextSessionId);
      setInput('');
      setStatus('ready');
      await loadHistory(nextSessionId);
    } catch (sendError) {
      console.error(sendError);
      setStatus('error');
      setError(
        sendError instanceof Error
          ? sendError.message
          : 'Spur could not reach our AI agent. Please try again.',
      );
    } finally {
      setIsSending(false);
    }
  }, [input, loadHistory, sessionId]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void sendMessage();
    },
    [sendMessage],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        void sendMessage();
      }
    },
    [sendMessage],
  );

  return {
    sessionId,
    messages,
    input,
    setInput,
    status,
    error,
    isSending,
    characterCount,
    handleSubmit,
    handleKeyDown,
    startNewConversation,
  };
}
