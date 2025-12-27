import { SESSION_STORAGE_KEY } from '@constants/chat';

export function loadSessionId(): string | null {
  return localStorage.getItem(SESSION_STORAGE_KEY);
}

export function saveSessionId(sessionId: string) {
  localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
}

export function clearSessionId() {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}
