/**
 * Pure helpers for inquiry chat scroll retention and message list merging.
 */

export const CHAT_BOTTOM_THRESHOLD_PX = 80;

export function isNearChatBottom(scrollTop, scrollHeight, clientHeight, threshold = CHAT_BOTTOM_THRESHOLD_PX) {
  const top = Number(scrollTop);
  const height = Number(scrollHeight);
  const view = Number(clientHeight);
  if (!Number.isFinite(top) || !Number.isFinite(height) || !Number.isFinite(view)) {
    return true;
  }
  if (height <= view) return true;
  return height - (top + view) <= threshold;
}

export function hasMessageListChanged(prev, next) {
  if (!Array.isArray(prev) || !Array.isArray(next)) return true;
  if (prev.length !== next.length) return true;
  for (let i = 0; i < prev.length; i += 1) {
    if (prev[i]?.id !== next[i]?.id || prev[i]?.message !== next[i]?.message) {
      return true;
    }
  }
  return false;
}

export function appendUniqueMessage(prev, incoming) {
  const list = Array.isArray(prev) ? prev : [];
  if (!incoming || typeof incoming !== 'object' || !incoming.id) return list;
  if (list.some((item) => item?.id === incoming.id)) return list;
  return [...list, incoming];
}
