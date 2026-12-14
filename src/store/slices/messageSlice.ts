import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { messageApi } from '../../api/messageApi';
import type {
  GetMessagesResult,
  Message,
  SendMessageRequest,
} from '../../types/message.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';

export interface ConversationMessagesBucket {
  items: Message[]; // oldest -> newest
  nextCursor: string | null;
  hasMore: boolean;
  status: 'idle' | 'loading' | 'loadingMore';
  error: string | null;
}

export interface MessageState {
  byConversation: Record<string, ConversationMessagesBucket>;
  sendStatus: 'idle' | 'loading';
  actionStatus: 'idle' | 'loading';
}

const DEFAULT_BUCKET: ConversationMessagesBucket = {
  items: [],
  nextCursor: null,
  hasMore: false,
  status: 'idle',
  error: null,
};

const initialState: MessageState = {
  byConversation: {},
  sendStatus: 'idle',
  actionStatus: 'idle',
};

function ensureBucket(
  state: MessageState,
  conversationId: string,
): ConversationMessagesBucket {
  if (!state.byConversation[conversationId]) {
    state.byConversation[conversationId] = { ...DEFAULT_BUCKET, items: [] };
  }
  return state.byConversation[conversationId];
}

export const fetchMessages = createAsyncThunk<
  GetMessagesResult & { conversationId: string; isLoadMore: boolean },
  { conversationId: string; cursor?: string; limit?: number },
  { rejectValue: ParsedApiError }
>(
  'message/fetch',
  async ({ conversationId, cursor, limit = 30 }, { rejectWithValue }) => {
    try {
      const result = await messageApi.getMessages(conversationId, {
        cursor,
        limit,
      });
      return {
        ...result,
        conversationId,
        isLoadMore: Boolean(cursor),
      };
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const sendMessageThunk = createAsyncThunk<
  { conversationId: string; message: Message },
  { conversationId: string; payload: SendMessageRequest },
  { rejectValue: ParsedApiError }
>('message/send', async ({ conversationId, payload }, { rejectWithValue }) => {
  try {
    const message = await messageApi.sendMessage(conversationId, payload);
    return { conversationId, message };
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const editMessageThunk = createAsyncThunk<
  { conversationId: string; message: Message },
  { conversationId: string; messageId: string; content: string },
  { rejectValue: ParsedApiError }
>(
  'message/edit',
  async ({ conversationId, messageId, content }, { rejectWithValue }) => {
    try {
      const message = await messageApi.editMessage(messageId, { content });
      return { conversationId, message };
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const deleteMessageThunk = createAsyncThunk<
  { conversationId: string; message: Message },
  { conversationId: string; messageId: string },
  { rejectValue: ParsedApiError }
>(
  'message/delete',
  async ({ conversationId, messageId }, { rejectWithValue }) => {
    try {
      const message = await messageApi.deleteMessage(messageId);
      return { conversationId, message };
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const toggleReactionThunk = createAsyncThunk<
  {
    conversationId: string;
    messageId: string;
    emoji: string;
    action: 'added' | 'removed';
    currentUser: { id: string; name: string };
  },
  {
    conversationId: string;
    messageId: string;
    emoji: string;
    currentUser: { id: string; name: string };
  },
  { rejectValue: ParsedApiError }
>(
  'message/toggleReaction',
  async (
    { conversationId, messageId, emoji, currentUser },
    { rejectWithValue },
  ) => {
    try {
      const res = await messageApi.toggleReaction(messageId, { emoji });
      return {
        conversationId,
        messageId,
        emoji: res.emoji,
        action: res.action,
        currentUser,
      };
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    receiveSocketMessage(
      state,
      action: PayloadAction<{ conversationId: string; message: Message }>,
    ) {
      const bucket = ensureBucket(state, action.payload.conversationId);
      const exists = bucket.items.some(m => m.id === action.payload.message.id);
      if (!exists) {
        bucket.items.push(action.payload.message);
      }
    },
    updateSocketMessage(
      state,
      action: PayloadAction<{ conversationId: string; message: Message }>,
    ) {
      const bucket = state.byConversation[action.payload.conversationId];
      if (!bucket) {
        return;
      }
      const idx = bucket.items.findIndex(
        m => m.id === action.payload.message.id,
      );
      if (idx >= 0) {
        bucket.items[idx] = action.payload.message;
      }
    },
    deleteSocketMessage(
      state,
      action: PayloadAction<{ conversationId: string; messageId: string }>,
    ) {
      const bucket = state.byConversation[action.payload.conversationId];
      if (!bucket) {
        return;
      }
      const msg = bucket.items.find(m => m.id === action.payload.messageId);
      if (msg) {
        msg.isDeleted = true;
        msg.content = 'This message was deleted';
        msg.reactions = [];
      }
    },
    toggleSocketReaction(
      state,
      action: PayloadAction<{
        messageId: string;
        action: 'added' | 'removed';
        emoji: string;
        userId: string;
      }>,
    ) {
      const { messageId, action: reactAction, emoji, userId } = action.payload;
      for (const bucket of Object.values(state.byConversation)) {
        const msg = bucket.items.find(m => m.id === messageId);
        if (!msg) {
          continue;
        }
        if (reactAction === 'removed') {
          msg.reactions = msg.reactions.filter(
            r => !(r.userId === userId && r.emoji === emoji),
          );
        } else if (
          !msg.reactions.some(r => r.userId === userId && r.emoji === emoji)
        ) {
          msg.reactions.push({
            id: `socket-${userId}-${emoji}-${Date.now()}`,
            emoji,
            userId,
            user: { id: userId, name: '' },
          });
        }
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMessages.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.conversationId);
        bucket.status = action.meta.arg.cursor ? 'loadingMore' : 'loading';
        bucket.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.conversationId);
        bucket.status = 'idle';
        bucket.nextCursor = action.payload.nextCursor;
        bucket.hasMore = action.payload.hasMore;

        if (action.payload.isLoadMore) {
          const existingIds = new Set(bucket.items.map(m => m.id));
          const older = action.payload.messages.filter(
            m => !existingIds.has(m.id),
          );
          bucket.items = [...older, ...bucket.items];
        } else {
          bucket.items = action.payload.messages;
        }
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.conversationId);
        bucket.status = 'idle';
        bucket.error =
          action.payload?.message ?? 'Unable to load messages right now.';
      })

      .addCase(sendMessageThunk.pending, state => {
        state.sendStatus = 'loading';
      })
      .addCase(sendMessageThunk.fulfilled, (state, action) => {
        state.sendStatus = 'idle';
        const bucket = ensureBucket(state, action.payload.conversationId);
        const exists = bucket.items.some(
          m => m.id === action.payload.message.id,
        );
        if (!exists) {
          bucket.items.push(action.payload.message);
        }
      })
      .addCase(sendMessageThunk.rejected, state => {
        state.sendStatus = 'idle';
      })

      .addCase(editMessageThunk.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(editMessageThunk.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        const bucket = state.byConversation[action.payload.conversationId];
        if (!bucket) {
          return;
        }
        const idx = bucket.items.findIndex(
          m => m.id === action.payload.message.id,
        );
        if (idx >= 0) {
          bucket.items[idx] = action.payload.message;
        }
      })
      .addCase(editMessageThunk.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(deleteMessageThunk.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(deleteMessageThunk.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        const bucket = state.byConversation[action.payload.conversationId];
        if (!bucket) {
          return;
        }
        const idx = bucket.items.findIndex(
          m => m.id === action.payload.message.id,
        );
        if (idx >= 0) {
          bucket.items[idx] = action.payload.message;
        }
      })
      .addCase(deleteMessageThunk.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(toggleReactionThunk.fulfilled, (state, action) => {
        const { conversationId, messageId, emoji, action: reactAction, currentUser } =
          action.payload;
        const bucket = state.byConversation[conversationId];
        if (!bucket) {
          return;
        }
        const msg = bucket.items.find(m => m.id === messageId);
        if (!msg) {
          return;
        }

        if (reactAction === 'removed') {
          msg.reactions = msg.reactions.filter(
            r => !(r.userId === currentUser.id && r.emoji === emoji),
          );
        } else {
          const alreadyExists = msg.reactions.some(
            r => r.userId === currentUser.id && r.emoji === emoji,
          );
          if (!alreadyExists) {
            msg.reactions.push({
              id: `local-${currentUser.id}-${emoji}-${Date.now()}`,
              emoji,
              userId: currentUser.id,
              user: currentUser,
            });
          }
        }
      })

      .addMatcher(
        action =>
          action.type === 'auth/logout/fulfilled' ||
          action.type === 'auth/logout/rejected' ||
          action.type === 'auth/sessionExpired',
        () => initialState,
      );
  },
});

export const {
  receiveSocketMessage,
  updateSocketMessage,
  deleteSocketMessage,
  toggleSocketReaction,
} = messageSlice.actions;

export const messageReducer = messageSlice.reducer;

