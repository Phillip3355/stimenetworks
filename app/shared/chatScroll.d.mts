export const CHAT_BOTTOM_THRESHOLD_PX: number;

export function isNearChatBottom(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
  threshold?: number,
): boolean;

export function hasMessageListChanged<T extends { id?: string; message?: string }>(
  prev: readonly T[],
  next: readonly T[],
): boolean;

export function appendUniqueMessage<T extends { id: string }>(
  prev: readonly T[],
  incoming: T | null | undefined,
): T[];
