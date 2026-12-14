import {
  addTypingUser,
  realtimeReducer,
  removeTypingUser,
  setActiveConversationId,
  setConnectionStatus,
  setConversationSeen,
} from '../src/store/slices/realtimeSlice';
import {
  deleteSocketMessage,
  messageReducer,
  receiveSocketMessage,
  toggleSocketReaction,
} from '../src/store/slices/messageSlice';

describe('realtime & socket reducers', () => {
  it('tracks typing, seen, and connection status', () => {
    let state = realtimeReducer(undefined, setConnectionStatus('connected'));
    state = realtimeReducer(state, setActiveConversationId('c1'));
    state = realtimeReducer(
      state,
      addTypingUser({ conversationId: 'c1', userId: 'u2', userName: 'Sakib' }),
    );
    expect(state.typingByConversation.c1).toHaveLength(1);

    state = realtimeReducer(
      state,
      removeTypingUser({ conversationId: 'c1', userId: 'u2' }),
    );
    expect(state.typingByConversation.c1).toHaveLength(0);

    state = realtimeReducer(
      state,
      setConversationSeen({
        conversationId: 'c1',
        messageId: 'm1',
        seenBy: { userId: 'u2', userName: 'Sakib' },
      }),
    );
    expect(state.seenByConversation.c1.messageId).toBe('m1');
  });

  it('handles socket new_message, reaction_toggled, and message_deleted', () => {
    let msgState = messageReducer(
      undefined,
      receiveSocketMessage({
        conversationId: 'c1',
        message: {
          id: 'm1',
          content: 'Hi',
          type: 'TEXT',
          isDeleted: false,
          isEdited: false,
          createdAt: '2026-12-14T10:00:00.000Z',
          updatedAt: '2026-12-14T10:00:00.000Z',
          sender: { id: 'u2', name: 'Sakib', avatar: null },
          replyTo: null,
          reactions: [],
        },
      }),
    );
    expect(msgState.byConversation.c1.items).toHaveLength(1);

    msgState = messageReducer(
      msgState,
      toggleSocketReaction({
        messageId: 'm1',
        action: 'added',
        emoji: '👍',
        userId: 'u1',
      }),
    );
    expect(msgState.byConversation.c1.items[0].reactions).toHaveLength(1);

    msgState = messageReducer(
      msgState,
      deleteSocketMessage({ conversationId: 'c1', messageId: 'm1' }),
    );
    expect(msgState.byConversation.c1.items[0].isDeleted).toBe(true);
    expect(msgState.byConversation.c1.items[0].content).toBe(
      'This message was deleted',
    );
  });
});

