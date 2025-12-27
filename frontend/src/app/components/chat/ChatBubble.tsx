import type { Message, MessageRole } from '@app-types/chat';

const ROLE_LABEL: Record<MessageRole, string> = {
  assistant: 'Spur',
  user: 'You',
  system: 'System',
};

type ChatBubbleProps = {
  message: Message;
};

export function ChatBubble({ message }: ChatBubbleProps) {
  const bubbleClasses =
    message.role === 'assistant'
      ? 'self-start bg-white text-slate-900 border-slate-200'
      : 'self-end bg-slate-900 text-white';

  return (
    <article className={`rounded-2xl px-5 py-4 shadow-lg max-w-[80%] flex flex-col gap-1 border ${bubbleClasses}`}>
      <header className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-indigo-400">
        <strong className="text-[0.75rem] text-indigo-500">{ROLE_LABEL[message.role]}</strong>
        <time className="text-[0.65rem] text-slate-500">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </header>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
    </article>
  );
}
