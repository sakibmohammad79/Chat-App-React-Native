import {
  buildInvertedChatItems,
  canDeleteMessage,
  canEditMessage,
  formatMessageDateLabel,
  groupReactions,
} from '../src/utils/messageHelpers';
import type { Message } from '../src/types/message.types';

const baseMessage: Message = {
  id: 'msg_1',
  content: 'Hello world',
  type: 'TEXT',
  isDeleted: false,
  isEdited: false,
  createdAt: '2026-12-14T10:00:00.000Z',
  updatedAt: '2026-12-14T10:00:00.000Z',
  sender: { id: 'u1', name: 'Sakib', avatar: null },
  replyTo: null,
  reactions: [
    {
      id: 'r1',
      emoji: '👍',
      userId: 'u1',
      user: { id: 'u1', name: 'Sakib' },
    },
    {
      id: 'r2',
      emoji: '👍',
      userId: 'u2',
      user: { id: 'u2', name: 'Alex' },
    },
    {
      id: 'r3',
      emoji: '❤️',
      userId: 'u2',
      user: { id: 'u2', name: 'Alex' },
    },
  ],
};

describe('messageHelpers', () => {
  it('groups reactions and tracks current user reactions', () => {
    expect(groupReactions(baseMessage.reactions, 'u1')).toEqual([
      { emoji: '👍', count: 2, reactedByMe: true },
      { emoji: '❤️', count: 1, reactedByMe: false },
    ]);
  });

  it('enforces edit and delete permissions', () => {
    expect(canEditMessage(baseMessage, 'u1')).toBe(true);
    expect(canEditMessage(baseMessage, 'u2')).toBe(false);

    expect(canDeleteMessage(baseMessage, 'u2', false)).toBe(false);
    expect(canDeleteMessage(baseMessage, 'u2', true)).toBe(true);

    const deletedMsg = { ...baseMessage, isDeleted: true };
    expect(canEditMessage(deletedMsg, 'u1')).toBe(false);
    expect(canDeleteMessage(deletedMsg, 'u1', true)).toBe(false);
  });

  it('formats Today, Yesterday, and builds inverted date dividers', () => {
    const now = new Date(2026, 11, 17, 14, 0, 0);
    const todayIso = new Date(2026, 11, 17, 10, 0, 0).toISOString();
    const yesterdayIso = new Date(2026, 11, 16, 18, 0, 0).toISOString();
    const olderIso = new Date(2025, 4, 2, 9, 0, 0).toISOString();

    expect(formatMessageDateLabel(todayIso, now)).toBe('Today');
    expect(formatMessageDateLabel(yesterdayIso, now)).toBe('Yesterday');
    expect(formatMessageDateLabel(olderIso, now)).toContain('2025');

    const messages: Message[] = [
      { ...baseMessage, id: 'm1', createdAt: yesterdayIso },
      { ...baseMessage, id: 'm2', createdAt: todayIso },
      { ...baseMessage, id: 'm3', createdAt: todayIso },
    ];

    const feed = buildInvertedChatItems(messages, now);
    expect(feed.map(item => item.id)).toEqual([
      'm3',
      'm2',
      expect.stringMatching(/^date-/),
      'm1',
      expect.stringMatching(/^date-/),
    ]);
    expect(feed[2]).toMatchObject({ kind: 'date', label: 'Today' });
    expect(feed[4]).toMatchObject({ kind: 'date', label: 'Yesterday' });
  });
});

