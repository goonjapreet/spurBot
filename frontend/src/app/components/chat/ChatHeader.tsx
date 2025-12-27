import type { ChatStatus } from '@app-types/chat';

import { StatusBadge } from './StatusBadge';

type ChatHeaderProps = {
  status: ChatStatus;
};

export function ChatHeader({ status }: ChatHeaderProps) {
  return (
    <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.4em] text-indigo-500 font-semibold">Spur Support</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-1">Your personal support agent</h1>
      </div>
      <StatusBadge status={status} />
    </header>
  );
}
