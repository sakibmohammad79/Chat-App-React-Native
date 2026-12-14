import { apiClient } from './apiClient';
import type { ApiResponse } from '../types/auth.types';
import type {
  EditMessageRequest,
  GetMessagesApiResponse,
  GetMessagesParams,
  GetMessagesResult,
  Message,
  SendMessageRequest,
  ToggleReactionRequest,
  ToggleReactionResponse,
} from '../types/message.types';

export const messageApi = {
  async getMessages(
    conversationId: string,
    { cursor, limit = 30 }: GetMessagesParams = {},
  ): Promise<GetMessagesResult> {
    const { data } = await apiClient.get<GetMessagesApiResponse>(
      `/conversations/${conversationId}/messages`,
      {
        params: {
          ...(cursor ? { cursor } : {}),
          limit,
        },
      },
    );

    return {
      messages: data.data,
      nextCursor: data.nextCursor,
      hasMore: data.hasMore,
    };
  },

  async sendMessage(
    conversationId: string,
    payload: SendMessageRequest,
  ): Promise<Message> {
    const { data } = await apiClient.post<ApiResponse<Message>>(
      `/conversations/${conversationId}/messages`,
      {
        type: 'TEXT',
        ...payload,
      },
    );
    return data.data;
  },

  async editMessage(
    messageId: string,
    payload: EditMessageRequest,
  ): Promise<Message> {
    const { data } = await apiClient.patch<ApiResponse<Message>>(
      `/messages/${messageId}`,
      payload,
    );
    return data.data;
  },

  async deleteMessage(messageId: string): Promise<Message> {
    const { data } = await apiClient.delete<ApiResponse<Message>>(
      `/messages/${messageId}`,
    );
    return data.data;
  },

  async toggleReaction(
    messageId: string,
    payload: ToggleReactionRequest,
  ): Promise<ToggleReactionResponse> {
    const { data } = await apiClient.post<ApiResponse<ToggleReactionResponse>>(
      `/messages/${messageId}/reaction`,
      payload,
    );
    return data.data;
  },
};

