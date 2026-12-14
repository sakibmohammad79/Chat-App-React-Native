import { configureStore } from '@reduxjs/toolkit';
import { configureApiAuthHandlers } from '../api/apiClient';
import {
  configureSocketHandlers,
  updateSocketToken,
} from '../services/socketService';
import {
  authReducer,
  sessionExpired,
  tokenRefreshed,
} from './slices/authSlice';
import {
  applySocketNewMessage,
  conversationReducer,
  updateMemberPresence,
} from './slices/conversationSlice';
import {
  deleteSocketMessage,
  messageReducer,
  receiveSocketMessage,
  toggleSocketReaction,
  updateSocketMessage,
} from './slices/messageSlice';
import {
  addTypingUser,
  realtimeReducer,
  removeTypingUser,
  setConnectionStatus,
  setConversationSeen,
  setSocketError,
} from './slices/realtimeSlice';
import { userReducer } from './slices/userSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    conversation: conversationReducer,
    message: messageReducer,
    realtime: realtimeReducer,
  },
});

configureApiAuthHandlers({
  onTokenRefreshed: token => {
    store.dispatch(tokenRefreshed(token));
    updateSocketToken(token);
  },
  onSessionExpired: () => {
    store.dispatch(sessionExpired());
  },
});

configureSocketHandlers({
  onConnectionChange: status => {
    store.dispatch(setConnectionStatus(status));
  },
  onNewMessage: message => {
    const state = store.getState();
    const activeConvId = state.realtime.activeConversationId;
    if (!activeConvId) {
      return;
    }

    store.dispatch(
      receiveSocketMessage({ conversationId: activeConvId, message }),
    );
    store.dispatch(
      applySocketNewMessage({
        conversationId: activeConvId,
        message,
        isActiveConversation: true,
        currentUserId: state.auth.user?.id,
      }),
    );
    store.dispatch(
      removeTypingUser({
        conversationId: activeConvId,
        userId: message.sender.id,
      }),
    );
  },
  onMessageEdited: message => {
    const buckets = store.getState().message.byConversation;
    for (const [conversationId, bucket] of Object.entries(buckets)) {
      if (bucket.items.some(m => m.id === message.id)) {
        store.dispatch(updateSocketMessage({ conversationId, message }));
      }
    }
  },
  onMessageDeleted: data => {
    store.dispatch(deleteSocketMessage(data));
  },
  onReactionToggled: data => {
    store.dispatch(toggleSocketReaction(data));
  },
  onUserTyping: data => {
    store.dispatch(addTypingUser(data));
  },
  onUserStopTyping: data => {
    store.dispatch(removeTypingUser(data));
  },
  onUserOnline: userId => {
    store.dispatch(updateMemberPresence({ userId, isOnline: true }));
  },
  onUserOffline: data => {
    store.dispatch(
      updateMemberPresence({
        userId: data.userId,
        isOnline: false,
        lastSeen: String(data.lastSeen),
      }),
    );
  },
  onMessageSeen: data => {
    store.dispatch(setConversationSeen(data));
  },
  onError: message => {
    store.dispatch(setSocketError(message));
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
