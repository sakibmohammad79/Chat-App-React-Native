import type { MessageType } from './conversation.types';
import type { Message } from './message.types';

export type SocketConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected';

export interface SocketSendMessagePayload {
  conversationId: string;
  content: string;
  type?: MessageType;
  replyToId?: string;
}

export interface SocketMarkSeenPayload {
  conversationId: string;
  messageId: string;
}

export interface SocketUserTypingEvent {
  conversationId: string;
  userId: string;
  userName: string;
}

export interface SocketUserStopTypingEvent {
  conversationId: string;
  userId: string;
}

export interface SocketUserOfflineEvent {
  userId: string;
  lastSeen: string;
}

export interface SocketMessageDeletedEvent {
  messageId: string;
  conversationId: string;
}

export interface SocketReactionToggledEvent {
  messageId: string;
  action: 'added' | 'removed';
  emoji: string;
  userId: string;
}

export interface SocketMessageSeenEvent {
  conversationId: string;
  messageId: string;
  seenBy: {
    userId: string;
    userName: string;
  };
}

export interface SocketErrorEvent {
  message: string;
}

export interface ClientToServerEvents {
  join_conversation: (conversationId: string) => void;
  leave_conversation: (conversationId: string) => void;
  send_message: (data: SocketSendMessagePayload) => void;
  typing_start: (conversationId: string) => void;
  typing_stop: (conversationId: string) => void;
  mark_seen: (data: SocketMarkSeenPayload) => void;
}

export interface ServerToClientEvents {
  new_message: (message: Message) => void;
  message_edited: (message: Message) => void;
  message_deleted: (data: SocketMessageDeletedEvent) => void;
  reaction_toggled: (data: SocketReactionToggledEvent) => void;
  user_typing: (data: SocketUserTypingEvent) => void;
  user_stop_typing: (data: SocketUserStopTypingEvent) => void;
  user_online: (userId: string) => void;
  user_offline: (data: SocketUserOfflineEvent) => void;
  message_seen: (data: SocketMessageSeenEvent) => void;
  error: (data: SocketErrorEvent) => void;
}
