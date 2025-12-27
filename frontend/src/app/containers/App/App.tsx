import { MAX_MESSAGE_LENGTH } from '@constants/chat';
import { ChatHeader } from '@components/chat/ChatHeader';
import { ErrorBanner } from '@components/chat/ErrorBanner';
import { MessageComposer } from '@components/chat/MessageComposer';
import { MessageList } from '@components/chat/MessageList';
import { useChatSession } from '@hooks/useChatSession';

export default function App() {
  const {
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
  } = useChatSession();

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-100 via-slate-100 to-white flex items-center justify-center px-4 py-6">
      <section className="w-full max-w-5xl bg-white rounded-3xl shadow-card-xl flex flex-col gap-5 p-6 sm:p-8 min-h-[80vh]">
        <ChatHeader status={status} />
        <ErrorBanner message={error} />
        <MessageList messages={messages} onStartNewConversation={startNewConversation} />
        <MessageComposer
          input={input}
          characterCount={characterCount}
          maxLength={MAX_MESSAGE_LENGTH}
          isSending={isSending}
          canReset={Boolean(sessionId)}
          onReset={startNewConversation}
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
          onInputChange={setInput}
        />
      </section>
    </main>
  );
}
