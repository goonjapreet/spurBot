import type { FormEvent, KeyboardEvent, ChangeEvent } from 'react';

type MessageComposerProps = {
  input: string;
  characterCount: number;
  maxLength: number;
  isSending: boolean;
  canReset: boolean;
  onReset: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onInputChange: (value: string) => void;
};

export function MessageComposer({
  input,
  characterCount,
  maxLength,
  isSending,
  canReset,
  onReset,
  onSubmit,
  onKeyDown,
  onInputChange,
}: MessageComposerProps) {
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onInputChange(event.target.value);
  };

  const disableSend = isSending || input.trim().length === 0;

  return (
    <form className="flex flex-col gap-3" onSubmit={onSubmit}>
      <label htmlFor="message-input" className="sr-only">
        Message Spur
      </label>
      <textarea
        id="message-input"
        name="message"
        placeholder="Type your question and press Enter…"
        value={input}
        onChange={handleChange}
        onKeyDown={onKeyDown}
        rows={3}
        maxLength={maxLength}
        className="w-full rounded-2xl border border-indigo-100 bg-slate-50 p-4 text-base text-slate-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 min-h-[90px]"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-slate-500">
          {characterCount}/{maxLength}
        </span>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          {canReset && (
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400 disabled:opacity-60"
              onClick={onReset}
              disabled={isSending}
            >
              Reset chat
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-spur-indigo px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300 transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:translate-y-0 disabled:bg-indigo-300 disabled:shadow-none"
            disabled={disableSend}
          >
            {isSending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>
    </form>
  );
}
