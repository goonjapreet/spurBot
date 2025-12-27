type EmptyStateProps = {
  onStartNewConversation: () => void;
};

export function EmptyState({ onStartNewConversation }: EmptyStateProps) {
  return (
    <div className="text-center text-slate-600 max-w-md mx-auto my-auto space-y-3">
      <h2 className="text-xl font-semibold text-slate-800">Need help?</h2>
      <p>Ask about shipping, returns, sizing, or anything else. Spur replies instantly with reliable store policies.</p>
      <button
        className="text-spur-indigo font-semibold hover:underline"
        type="button"
        onClick={onStartNewConversation}
      >
        Start a fresh chat
      </button>
    </div>
  );
}
