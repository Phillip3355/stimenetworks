import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  appendUniqueMessage,
  hasMessageListChanged,
  isNearChatBottom,
} from '../app/shared/chatScroll.mjs';

test('isNearChatBottom detects whether the reader is scrolled up vs near bottom', () => {
  assert.equal(isNearChatBottom(0, 400, 500), true); // content shorter than viewport
  assert.equal(isNearChatBottom(420, 1000, 500), true); // exactly 80px from bottom
  assert.equal(isNearChatBottom(490, 1000, 500), true); // 10px from bottom
  assert.equal(isNearChatBottom(200, 1000, 500), false); // 300px scrolled up reading history
  assert.equal(isNearChatBottom(0, 1000, 500), false); // scrolled to very top
});

test('hasMessageListChanged prevents redundant state replacement during guest polling', () => {
  const a = [
    { id: '1', message: 'hello' },
    { id: '2', message: 'world' },
  ];
  const same = [
    { id: '1', message: 'hello' },
    { id: '2', message: 'world' },
  ];
  const added = [...same, { id: '3', message: 'new' }];

  assert.equal(hasMessageListChanged(a, same), false);
  assert.equal(hasMessageListChanged(a, added), true);
  assert.equal(hasMessageListChanged([], a), true);
});

test('appendUniqueMessage appends sent messages immediately without duplicating realtime events', () => {
  const initial = [{ id: 'm1', message: 'first' }];
  const afterSend = appendUniqueMessage(initial, { id: 'm2', message: 'second' });
  assert.equal(afterSend.length, 2);
  assert.equal(afterSend[1].id, 'm2');

  const afterRealtimeDup = appendUniqueMessage(afterSend, { id: 'm2', message: 'second' });
  assert.equal(afterRealtimeDup, afterSend);
});

test('support and taskboard chats guard IME, avoid header class collision, and stabilize subscription deps', async () => {
  const [supportSrc, taskboardSrc] = await Promise.all([
    readFile(new URL('../app/support/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/taskboard/page.tsx', import.meta.url), 'utf8'),
  ]);

  assert.match(supportSrc, /isComposing/);
  assert.match(supportSrc, /hasMessageListChanged/);
  assert.match(supportSrc, /appendUniqueMessage/);
  assert.match(supportSrc, /\[selectedInquiryId,\s*selectedInquiryCode,\s*selectedIsGuest\]/);

  assert.match(taskboardSrc, /isComposing/);
  assert.match(taskboardSrc, /appendUniqueMessage/);
  assert.match(taskboardSrc, /\[selectedInquiryId\]/);
  assert.doesNotMatch(taskboardSrc, /styles\.chatFeed.*styles\.adminChatHeader/);
});
