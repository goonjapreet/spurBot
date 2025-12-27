import { STATUS_COPY } from '@constants/chat';
import type { ChatStatus } from '@app-types/chat';

const STATUS_STYLES: Record<ChatStatus, string> = {
  sending: 'bg-amber-100 text-amber-900',
  ready: 'bg-emerald-100 text-emerald-900',
  error: 'bg-rose-100 text-rose-900',
  idle: 'bg-indigo-50 text-indigo-900',
};

type StatusBadgeProps = {
  status: ChatStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold ${STATUS_STYLES[status]}`}
      aria-live="polite"
    >
      {STATUS_COPY[status]}
    </div>
  );
}
