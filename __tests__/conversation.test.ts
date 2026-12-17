import {
  filterConversations,
  getConversationDisplay,
  getLastMessagePreview,
  isUserGroupAdmin,
} from '../src/utils/conversationHelpers';
import { validateCreateGroupForm } from '../src/utils/conversationValidation';
import type { Conversation } from '../src/types/conversation.types';

const samplePrivateConv: Conversation = {
  id: 'conv_1',
  isGroup: false,
  name: null,
  avatar: null,
  inviteToken: null,
  createdAt: '2026-12-14T10:00:00.000Z',
  updatedAt: '2026-12-14T10:05:00.000Z',
  unreadCount: 2,
  members: [
    {
      id: 'm1',
      role: 'ADMIN',
      joinedAt: '2026-12-14T10:00:00.000Z',
      lastReadAt: '2026-12-14T10:00:00.000Z',
      user: {
        id: 'u1',
        name: 'Me',
        email: 'me@example.com',
        avatar: null,
        isOnline: true,
        lastSeen: '2026-12-14T10:05:00.000Z',
      },
    },
    {
      id: 'm2',
      role: 'MEMBER',
      joinedAt: '2026-12-14T10:00:00.000Z',
      lastReadAt: '2026-12-14T10:00:00.000Z',
      user: {
        id: 'u2',
        name: 'Sakib Hasan',
        email: 'sakib@example.com',
        avatar: null,
        isOnline: true,
        lastSeen: '2026-12-14T10:05:00.000Z',
      },
    },
  ],
  messages: [
    {
      id: 'msg1',
      content: 'Hey there',
      type: 'TEXT',
      createdAt: '2026-12-14T10:05:00.000Z',
      sender: { id: 'u2', name: 'Sakib Hasan', avatar: null },
    },
  ],
};

describe('conversationHelpers & validation', () => {
  it('resolves peer display info and last message preview', () => {
    const display = getConversationDisplay(samplePrivateConv, 'u1');
    expect(display.title).toBe('Sakib Hasan');
    expect(display.isOnline).toBe(true);
    expect(getLastMessagePreview(samplePrivateConv, 'u1')).toBe('Hey there');
    expect(isUserGroupAdmin(samplePrivateConv, 'u1')).toBe(true);
    expect(isUserGroupAdmin(samplePrivateConv, 'u2')).toBe(false);
  });

  it('validates group creation rules', () => {
    expect(validateCreateGroupForm({ name: 'A', memberCount: 1 })).toEqual({
      name: 'Group name must be at least 2 characters',
      members: 'Select at least 2 members to create a group',
    });

    expect(
      validateCreateGroupForm({ name: 'Team Chat', memberCount: 2 }),
    ).toEqual({});
  });

  it('filters conversations by peer name, email, or last message', () => {
    const list = [samplePrivateConv];
    expect(filterConversations(list, 'u1', '')).toHaveLength(1);
    expect(filterConversations(list, 'u1', 'sakib')).toHaveLength(1);
    expect(filterConversations(list, 'u1', 'hey there')).toHaveLength(1);
    expect(filterConversations(list, 'u1', 'unknown')).toHaveLength(0);
  });
});

