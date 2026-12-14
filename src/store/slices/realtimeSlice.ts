import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  SocketConnectionStatus,
  SocketMessageSeenEvent,
  SocketUserTypingEvent,
} from '../../types/socket.types';

export type { SocketConnectionStatus };

export interface TypingUser {
  userId: string;
  userName: string;
}

export interface RealtimeState {
  connectionStatus: SocketConnectionStatus;
  activeConversationId: string | null;
  typingByConversation: Record<string, TypingUser[]>;
  seenByConversation: Record<string, SocketMessageSeenEvent>;
  socketError: string | null;
}

const initialState: RealtimeState = {
  connectionStatus: 'disconnected',
  activeConversationId: null,
  typingByConversation: {},
  seenByConversation: {},
  socketError: null,
};

const realtimeSlice = createSlice({
  name: 'realtime',
  initialState,
  reducers: {
    setConnectionStatus(state, action: PayloadAction<SocketConnectionStatus>) {
      state.connectionStatus = action.payload;
      if (action.payload === 'connected') {
        state.socketError = null;
      }
    },
    setActiveConversationId(state, action: PayloadAction<string | null>) {
      state.activeConversationId = action.payload;
    },
    addTypingUser(state, action: PayloadAction<SocketUserTypingEvent>) {
      const { conversationId, userId, userName } = action.payload;
      const list = state.typingByConversation[conversationId] ?? [];
      if (!list.some(u => u.userId === userId)) {
        state.typingByConversation[conversationId] = [
          ...list,
          { userId, userName },
        ];
      }
    },
    removeTypingUser(
      state,
      action: PayloadAction<{ conversationId: string; userId: string }>,
    ) {
      const { conversationId, userId } = action.payload;
      const list = state.typingByConversation[conversationId];
      if (!list) {
        return;
      }
      state.typingByConversation[conversationId] = list.filter(
        u => u.userId !== userId,
      );
    },
    setConversationSeen(state, action: PayloadAction<SocketMessageSeenEvent>) {
      state.seenByConversation[action.payload.conversationId] = action.payload;
    },
    setSocketError(state, action: PayloadAction<string | null>) {
      state.socketError = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addMatcher(
      action =>
        action.type === 'auth/logout/fulfilled' ||
        action.type === 'auth/logout/rejected' ||
        action.type === 'auth/sessionExpired',
      () => initialState,
    );
  },
});

export const {
  setConnectionStatus,
  setActiveConversationId,
  addTypingUser,
  removeTypingUser,
  setConversationSeen,
  setSocketError,
} = realtimeSlice.actions;

export const realtimeReducer = realtimeSlice.reducer;
