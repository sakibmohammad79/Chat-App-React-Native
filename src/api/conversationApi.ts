import { apiClient } from './apiClient';
import type { ApiResponse } from '../types/auth.types';
import type {
  AddMembersRequest,
  Conversation,
  CreateConversationRequest,
  CreateGroupRequest,
  UpdateGroupRequest,
} from '../types/conversation.types';

export const conversationApi = {
  async getMyConversations(): Promise<Conversation[]> {
    const { data } = await apiClient.get<ApiResponse<Conversation[]>>(
      '/conversations',
    );
    return data.data;
  },

  async getConversationById(conversationId: string): Promise<Conversation> {
    const { data } = await apiClient.get<ApiResponse<Conversation>>(
      `/conversations/${conversationId}`,
    );
    return data.data;
  },

  async createConversation(
    payload: CreateConversationRequest,
  ): Promise<Conversation> {
    const { data } = await apiClient.post<ApiResponse<Conversation>>(
      '/conversations',
      payload,
    );
    return data.data;
  },

  async createGroup(payload: CreateGroupRequest): Promise<Conversation> {
    const { data } = await apiClient.post<ApiResponse<Conversation>>(
      '/conversations/group',
      payload,
    );
    return data.data;
  },

  async updateGroup(
    conversationId: string,
    payload: UpdateGroupRequest,
  ): Promise<Conversation> {
    const { data } = await apiClient.patch<ApiResponse<Conversation>>(
      `/conversations/${conversationId}`,
      payload,
    );
    return data.data;
  },

  async addMembers(
    conversationId: string,
    payload: AddMembersRequest,
  ): Promise<Conversation> {
    const { data } = await apiClient.post<ApiResponse<Conversation>>(
      `/conversations/${conversationId}/members`,
      payload,
    );
    return data.data;
  },

  async removeMember(conversationId: string, userId: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(
      `/conversations/${conversationId}/members/${userId}`,
    );
  },

  async leaveGroup(conversationId: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(
      `/conversations/${conversationId}/leave`,
    );
  },

  async markAsRead(conversationId: string): Promise<void> {
    await apiClient.patch<ApiResponse<null>>(
      `/conversations/${conversationId}/read`,
    );
  },
};

