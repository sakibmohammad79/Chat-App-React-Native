import type { MessageType } from './conversation.types';

export interface MessageSender {
  id: string;
  name: string;
  avatar: string | null;
}

export interface MessageReplyPreview {
  id: string;
  content: string;
  isDeleted: boolean;
  sender: {
    id: string;
    name: string;
  };
}

export interface MessageReaction {
  id: string;
  emoji: string;
  userId: string;
  user: {
    id: string;
    name: string;
  };
}

export interface Message {
  id: string;
  content: string;
  type: MessageType;
  isDeleted: boolean;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
  sender: MessageSender;
  replyTo: MessageReplyPreview | null;
  reactions: MessageReaction[];
}

export interface GetMessagesApiResponse {
  success: boolean;
  message: string;
  data: Message[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface GetMessagesResult {
  messages: Message[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface GetMessagesParams {
  cursor?: string;
  limit?: number;
}

export interface SendMessageRequest {
  content: string;
  type?: MessageType;
  replyToId?: string;
}

export interface EditMessageRequest {
  content: string;
}

export interface ToggleReactionRequest {
  emoji: string;
}

export interface ToggleReactionResponse {
  action: 'added' | 'removed';
  emoji: string;
}

