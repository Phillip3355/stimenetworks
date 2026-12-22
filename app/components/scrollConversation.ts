import { isNearChatBottom } from '../shared/chatScroll.mjs';

const positionedPanels = new WeakSet<HTMLElement>();

export interface ScrollConversationOptions {
  /** Force jump to bottom (e.g. initial room open or user just sent a message). */
  force?: boolean;
  /** Whether the user was near the bottom before the update arrived. */
  stickToBottom?: boolean;
  /** Jump instantly (used on initial ticket open so long chats do not crawl). */
  instant?: boolean;
}

export default function scrollConversation(
  end: HTMLElement | null,
  reduced: boolean,
  options: ScrollConversationOptions = {},
) {
  const feed = end?.parentElement;
  if (!feed) return;

  const { force = false, stickToBottom = true, instant = false } = options;
  const shouldScroll =
    force ||
    stickToBottom ||
    isNearChatBottom(feed.scrollTop, feed.scrollHeight, feed.clientHeight);

  if (shouldScroll) {
    const behavior: ScrollBehavior = reduced || instant ? 'auto' : 'smooth';
    feed.scrollTo({ top: feed.scrollHeight, behavior });
  }

  if (!force) return;
  const panel = feed.closest<HTMLElement>('[data-chat-panel]');
  if (!panel || positionedPanels.has(panel)) return;
  positionedPanels.add(panel);
  const grid = panel.parentElement;
  if (grid && getComputedStyle(grid).gridTemplateColumns.split(' ').length === 1) {
    panel.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  }
}
