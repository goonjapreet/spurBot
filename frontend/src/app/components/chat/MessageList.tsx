import { useEffect, useRef } from 'react';

import type { Message } from '@app-types/chat';

import { ChatBubble } from './ChatBubble';
import { EmptyState } from './EmptyState';

type MessageListProps = {
  messages: Message[];
  onStartNewConversation: () => void;
};

export function MessageList({ messages, onStartNewConversation }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div
        className="flex-1 min-h-0 overflow-y-auto rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50 p-4 sm:p-6 flex flex-col gap-4"
        aria-live="polite"
      >
        <EmptyState onStartNewConversation={onStartNewConversation} />
      </div>
    );
  }

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50 p-4 sm:p-6 flex flex-col gap-4"
      aria-live="polite"
    >
      {messages.map((message) => (
        <ChatBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
