import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

declare const __API_BASE__: string;

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? __API_BASE__ ?? 'http://localhost:4000';

const SESSION_STORAGE_KEY = 'spur-session-id';
const MAX_MESSAGE_LENGTH = 1200;

type MessageRole = 'user' | 'assistant' | 'system';

export type Message = {
  id: number;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

const statusCopy: Record<'idle' | 'sending' | 'ready' | 'error', string> = {
  idle: 'Ready',
  sending: 'Agent is typing…',
  ready: 'Reply sent',
  error: 'Something went wrong',
};

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'ready' | 'error'>('idle');
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const characterCount = useMemo(() => input.trim().length, [input]);

  useEffect(() => {
    const storedId = localStorage.getItem(SESSION_STORAGE_KEY);
    if (storedId) {
      loadHistory(storedId);
    }
  }, []);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const loadHistory = async (targetSessionId: string) => {
    try {
      const response = await fetch(`${API_BASE}/chat/${targetSessionId}`);
      if (!response.ok) {
        if (response.status === 404) {
          localStorage.removeItem(SESSION_STORAGE_KEY);
          setSessionId(null);
          setMessages([]);
          return;
        }
        throw new Error('Unable to fetch conversation history.');
      }
      const payload = await response.json();
      setSessionId(payload.sessionId);
      setMessages(payload.messages);
      localStorage.setItem(SESSION_STORAGE_KEY, payload.sessionId);
    } catch (historyError) {
      console.error(historyError);
      setError('Unable to load your conversation history. Start a new chat anytime.');
    }
  };

  const startNewConversation = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setSessionId(null);
    setMessages([]);
    setInput('');
    setStatus('idle');
    setError(null);
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || trimmed.length === 0) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Messages are limited to ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setIsSending(true);
    setStatus('sending');
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          sessionId: sessionId ?? undefined,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Something went wrong.');
      }

      const nextSessionId = payload.sessionId;
      setSessionId(nextSessionId);
      localStorage.setItem(SESSION_STORAGE_KEY, nextSessionId);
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
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const bubbleClasses = (role: MessageRole) =>
    [
      'rounded-2xl px-5 py-4 shadow-lg max-w-[80%] flex flex-col gap-1 border border-transparent',
      role === 'assistant'
        ? 'self-start bg-white text-slate-900 border-slate-200'
        : 'self-end bg-slate-900 text-white',
    ].join(' ');

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-100 via-slate-100 to-white flex items-center justify-center px-4 py-6">
      <section className="w-full max-w-5xl bg-white rounded-3xl shadow-card-xl flex flex-col gap-5 p-6 sm:p-8 min-h-[80vh]">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-indigo-500 font-semibold">
              Spur Support
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">
              Your personal support agent
            </h1>
          </div>
          <div
            className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold ${
              status === 'sending'
                ? 'bg-amber-100 text-amber-900'
                : status === 'ready'
                  ? 'bg-emerald-100 text-emerald-900'
                  : status === 'error'
                    ? 'bg-rose-100 text-rose-900'
                    : 'bg-indigo-50 text-indigo-900'
            }`}
          >
            {statusCopy[status]}
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800" role="alert">
            {error}
          </div>
        )}

        <div
          className="flex-1 min-h-0 overflow-y-auto rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50 p-4 sm:p-6 flex flex-col gap-4"
          ref={messageListRef}
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <div className="text-center text-slate-600 max-w-md mx-auto my-auto space-y-3">
              <h2 className="text-xl font-semibold text-slate-800">Need help?</h2>
              <p>
                Ask about shipping, returns, sizing, or anything else. Spur replies instantly with
                reliable store policies.
              </p>
              <button
                className="text-spur-indigo font-semibold hover:underline"
                type="button"
                onClick={startNewConversation}
              >
                Start a fresh chat
              </button>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <article key={message.id} className={bubbleClasses(message.role)}>
                  <header className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-indigo-400">
                    <strong className="text-[0.75rem] text-indigo-500">
                      {message.role === 'assistant' ? 'Spur' : 'You'}
                    </strong>
                    <time className="text-[0.65rem] text-slate-500">
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </header>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                </article>
              ))}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <label htmlFor="message-input" className="sr-only">
            Message Spur
          </label>
          <textarea
            id="message-input"
            name="message"
            placeholder="Type your question and press Enter…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            maxLength={MAX_MESSAGE_LENGTH}
            className="w-full rounded-2xl border border-indigo-100 bg-slate-50 p-4 text-base text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 min-h-[90px]"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-500">
              {characterCount}/{MAX_MESSAGE_LENGTH}
            </span>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              {sessionId && (
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400 disabled:opacity-60"
                  onClick={startNewConversation}
                  disabled={isSending}
                >
                  Reset chat
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-spur-indigo px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300 transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:translate-y-0 disabled:bg-indigo-300 disabled:shadow-none"
                disabled={isSending || input.trim().length === 0}
              >
                {isSending ? 'Sending…' : 'Send'}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
