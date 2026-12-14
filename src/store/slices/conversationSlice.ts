import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { conversationApi } from '../../api/conversationApi';
import type {
  AddMembersRequest,
  Conversation,
  CreateGroupRequest,
  UpdateGroupRequest,
} from '../../types/conversation.types';
import type { Message } from '../../types/message.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';

export interface ConversationState {
  items: Conversation[];
  listStatus: 'idle' | 'loading' | 'refreshing';
  listError: string | null;
  actionStatus: 'idle' | 'loading';
}

const initialState: ConversationState = {
  items: [],
  listStatus: 'idle',
  listError: null,
  actionStatus: 'idle',
};

function upsertConversation(list: Conversation[], conv: Conversation): void {
  const index = list.findIndex(item => item.id === conv.id);
  const existingUnread = index >= 0 ? list[index].unreadCount : undefined;
  const merged: Conversation = {
    ...conv,
    unreadCount: conv.unreadCount ?? existingUnread ?? 0,
  };
  if (index >= 0) {
    list.splice(index, 1);
  }
  list.unshift(merged);
}

export const fetchConversations = createAsyncThunk<
  Conversation[],
  { silent?: boolean } | undefined,
  { rejectValue: ParsedApiError }
>('conversation/fetchAll', async (_arg, { rejectWithValue }) => {
  try {
    return await conversationApi.getMyConversations();
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const fetchConversationById = createAsyncThunk<
  Conversation,
  string,
  { rejectValue: ParsedApiError }
>('conversation/fetchById', async (conversationId, { rejectWithValue }) => {
  try {
    return await conversationApi.getConversationById(conversationId);
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const createPrivateConversation = createAsyncThunk<
  Conversation,
  string,
  { rejectValue: ParsedApiError }
>('conversation/createPrivate', async (targetUserId, { rejectWithValue }) => {
  try {
    return await conversationApi.createConversation({ targetUserId });
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const createGroupConversation = createAsyncThunk<
  Conversation,
  CreateGroupRequest,
  { rejectValue: ParsedApiError }
>('conversation/createGroup', async (payload, { rejectWithValue }) => {
  try {
    return await conversationApi.createGroup(payload);
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const renameGroupConversation = createAsyncThunk<
  Conversation,
  { conversationId: string; payload: UpdateGroupRequest },
  { rejectValue: ParsedApiError }
>(
  'conversation/renameGroup',
  async ({ conversationId, payload }, { rejectWithValue }) => {
    try {
      return await conversationApi.updateGroup(conversationId, payload);
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const addGroupMembers = createAsyncThunk<
  Conversation,
  { conversationId: string; payload: AddMembersRequest },
  { rejectValue: ParsedApiError }
>(
  'conversation/addMembers',
  async ({ conversationId, payload }, { rejectWithValue }) => {
    try {
      return await conversationApi.addMembers(conversationId, payload);
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const removeGroupMember = createAsyncThunk<
  { conversationId: string; userId: string },
  { conversationId: string; userId: string },
  { rejectValue: ParsedApiError }
>(
  'conversation/removeMember',
  async ({ conversationId, userId }, { rejectWithValue }) => {
    try {
      await conversationApi.removeMember(conversationId, userId);
      return { conversationId, userId };
    } catch (err) {
      return rejectWithValue(parseApiError(err));
    }
  },
);

export const leaveGroupConversation = createAsyncThunk<
  string,
  string,
  { rejectValue: ParsedApiError }
>('conversation/leaveGroup', async (conversationId, { rejectWithValue }) => {
  try {
    await conversationApi.leaveGroup(conversationId);
    return conversationId;
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const markConversationRead = createAsyncThunk<
  string,
  string,
  { rejectValue: ParsedApiError }
>('conversation/markAsRead', async (conversationId, { rejectWithValue }) => {
  try {
    await conversationApi.markAsRead(conversationId);
    return conversationId;
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

const conversationSlice = createSlice({
  name: 'conversation',
  initialState,
  reducers: {
    updateMemberPresence(
      state,
      action: PayloadAction<{
        userId: string;
        isOnline: boolean;
        lastSeen?: string;
      }>,
    ) {
      const { userId, isOnline, lastSeen } = action.payload;
      for (const conv of state.items) {
        for (const member of conv.members) {
          if (member.user.id === userId) {
            member.user.isOnline = isOnline;
            if (lastSeen) {
              member.user.lastSeen = lastSeen;
            }
          }
        }
      }
    },
    applySocketNewMessage(
      state,
      action: PayloadAction<{
        conversationId: string;
        message: Message;
        isActiveConversation: boolean;
        currentUserId?: string;
      }>,
    ) {
      const {
        conversationId,
        message,
        isActiveConversation,
        currentUserId,
      } = action.payload;
      const idx = state.items.findIndex(c => c.id === conversationId);
      if (idx < 0) {
        return;
      }
      const conv = state.items[idx];
      conv.messages = [
        {
          id: message.id,
          content: message.content,
          type: message.type,
          createdAt: message.createdAt,
          sender: message.sender,
        },
      ];
      conv.updatedAt = message.createdAt;
      if (
        !isActiveConversation &&
        currentUserId &&
        message.sender.id !== currentUserId
      ) {
        conv.unreadCount = (conv.unreadCount ?? 0) + 1;
      }
      state.items.splice(idx, 1);
      state.items.unshift(conv);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchConversations.pending, (state, action) => {
        state.listStatus = action.meta.arg?.silent ? 'refreshing' : 'loading';
        state.listError = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.listStatus = 'idle';
        state.items = action.payload;
        state.listError = null;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.listStatus = 'idle';
        state.listError =
          action.payload?.message ?? 'Unable to load conversations.';
      })

      .addCase(fetchConversationById.fulfilled, (state, action) => {
        const index = state.items.findIndex(c => c.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = {
            ...action.payload,
            unreadCount: state.items[index].unreadCount ?? 0,
          };
        } else {
          state.items.unshift(action.payload);
        }
      })

      .addCase(createPrivateConversation.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(createPrivateConversation.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        upsertConversation(state.items, action.payload);
      })
      .addCase(createPrivateConversation.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(createGroupConversation.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(createGroupConversation.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        upsertConversation(state.items, action.payload);
      })
      .addCase(createGroupConversation.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(renameGroupConversation.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(renameGroupConversation.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        const index = state.items.findIndex(c => c.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = {
            ...action.payload,
            unreadCount: state.items[index].unreadCount ?? 0,
          };
        }
      })
      .addCase(renameGroupConversation.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(addGroupMembers.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(addGroupMembers.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        const index = state.items.findIndex(c => c.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = {
            ...action.payload,
            unreadCount: state.items[index].unreadCount ?? 0,
          };
        }
      })
      .addCase(addGroupMembers.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(removeGroupMember.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(removeGroupMember.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        const conv = state.items.find(
          c => c.id === action.payload.conversationId,
        );
        if (conv) {
          conv.members = conv.members.filter(
            m => m.user.id !== action.payload.userId,
          );
        }
      })
      .addCase(removeGroupMember.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(leaveGroupConversation.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(leaveGroupConversation.fulfilled, (state, action) => {
        state.actionStatus = 'idle';
        state.items = state.items.filter(c => c.id !== action.payload);
      })
      .addCase(leaveGroupConversation.rejected, state => {
        state.actionStatus = 'idle';
      })

      .addCase(markConversationRead.fulfilled, (state, action) => {
        const conv = state.items.find(c => c.id === action.payload);
        if (conv) {
          conv.unreadCount = 0;
        }
      })

      .addMatcher(
        action => action.type === 'message/send/fulfilled',
        (state, action: any) => {
          const { conversationId, message } = action.payload;
          const idx = state.items.findIndex(c => c.id === conversationId);
          if (idx >= 0) {
            const conv = state.items[idx];
            conv.messages = [
              {
                id: message.id,
                content: message.content,
                type: message.type,
                createdAt: message.createdAt,
                sender: message.sender,
              },
            ];
            conv.updatedAt = message.createdAt;
            state.items.splice(idx, 1);
            state.items.unshift(conv);
          }
        },
      )

      .addMatcher(
        action =>
          action.type === 'message/edit/fulfilled' ||
          action.type === 'message/delete/fulfilled',
        (state, action: any) => {
          const { conversationId, message } = action.payload;
          const conv = state.items.find(c => c.id === conversationId);
          if (conv && conv.messages[0]?.id === message.id) {
            conv.messages = message.isDeleted
              ? []
              : [
                  {
                    id: message.id,
                    content: message.content,
                    type: message.type,
                    createdAt: message.createdAt,
                    sender: message.sender,
                  },
                ];
          }
        },
      )

      .addMatcher(
        action =>
          action.type === 'auth/logout/fulfilled' ||
          action.type === 'auth/logout/rejected' ||
          action.type === 'auth/sessionExpired',
        () => initialState,
      );
  },
});

export const { updateMemberPresence, applySocketNewMessage } =
  conversationSlice.actions;

export const conversationReducer = conversationSlice.reducer;

