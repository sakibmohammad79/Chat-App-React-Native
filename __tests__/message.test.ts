import {
  canDeleteMessage,
  canEditMessage,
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
});

