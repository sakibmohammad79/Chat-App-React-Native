import { io, type Socket } from 'socket.io-client';
import { ENV } from '../config/env';
import type { Message } from '../types/message.types';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  SocketConnectionStatus,
  SocketMarkSeenPayload,
  SocketMessageDeletedEvent,
  SocketMessageSeenEvent,
  SocketReactionToggledEvent,
  SocketSendMessagePayload,
  SocketUserOfflineEvent,
  SocketUserStopTypingEvent,
  SocketUserTypingEvent,
} from '../types/socket.types';

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export interface SocketHandlers {
  onConnectionChange?: (status: SocketConnectionStatus) => void;
  onNewMessage?: (message: Message) => void;
  onMessageEdited?: (message: Message) => void;
  onMessageDeleted?: (data: SocketMessageDeletedEvent) => void;
  onReactionToggled?: (data: SocketReactionToggledEvent) => void;
  onUserTyping?: (data: SocketUserTypingEvent) => void;
  onUserStopTyping?: (data: SocketUserStopTypingEvent) => void;
  onUserOnline?: (userId: string) => void;
  onUserOffline?: (data: SocketUserOfflineEvent) => void;
  onMessageSeen?: (data: SocketMessageSeenEvent) => void;
  onError?: (message: string) => void;
}

let socket: ChatSocket | null = null;
let handlers: SocketHandlers = {};

export function configureSocketHandlers(nextHandlers: SocketHandlers): void {
  handlers = nextHandlers;
}

function attachListeners(instance: ChatSocket): void {
  instance.on('connect', () => {
    handlers.onConnectionChange?.('connected');
  });

  instance.on('disconnect', () => {
    handlers.onConnectionChange?.('disconnected');
  });

  instance.on('connect_error', err => {
    handlers.onConnectionChange?.('disconnected');
    handlers.onError?.(err.message || 'Socket connection failed');
  });

  instance.on('new_message', message => {
    handlers.onNewMessage?.(message);
  });

  instance.on('message_edited', message => {
    handlers.onMessageEdited?.(message);
  });

  instance.on('message_deleted', data => {
    handlers.onMessageDeleted?.(data);
  });

  instance.on('reaction_toggled', data => {
    handlers.onReactionToggled?.(data);
  });

  instance.on('user_typing', data => {
    handlers.onUserTyping?.(data);
  });

  instance.on('user_stop_typing', data => {
    handlers.onUserStopTyping?.(data);
  });

  instance.on('user_online', userId => {
    handlers.onUserOnline?.(userId);
  });

  instance.on('user_offline', data => {
    handlers.onUserOffline?.(data);
  });

  instance.on('message_seen', data => {
    handlers.onMessageSeen?.(data);
  });

  instance.on('error', data => {
    handlers.onError?.(data.message);
  });
}

export function connectSocket(token: string): void {
  if (socket) {
    socket.auth = { token };
    if (!socket.connected) {
      handlers.onConnectionChange?.('connecting');
      socket.connect();
    }
    return;
  }

  handlers.onConnectionChange?.('connecting');

  const instance: ChatSocket = io(ENV.SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1500,
  });

  attachListeners(instance);
  socket = instance;
}

export function updateSocketToken(token: string): void {
  if (!socket) {
    return;
  }
  socket.auth = { token };
  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket(): void {
  if (!socket) {
    return;
  }
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
  handlers.onConnectionChange?.('disconnected');
}

export function isSocketConnected(): boolean {
  return Boolean(socket?.connected);
}

export function joinConversationRoom(conversationId: string): void {
  socket?.emit('join_conversation', conversationId);
}

export function leaveConversationRoom(conversationId: string): void {
  socket?.emit('leave_conversation', conversationId);
}

export function emitSendMessage(payload: SocketSendMessagePayload): void {
  socket?.emit('send_message', payload);
}

export function emitTypingStart(conversationId: string): void {
  socket?.emit('typing_start', conversationId);
}

export function emitTypingStop(conversationId: string): void {
  socket?.emit('typing_stop', conversationId);
}

export function emitMarkSeen(payload: SocketMarkSeenPayload): void {
  socket?.emit('mark_seen', payload);
}

