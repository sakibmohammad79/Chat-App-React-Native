export type MemberRole = 'ADMIN' | 'MEMBER';
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE';

export interface ConversationUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  isOnline: boolean;
  lastSeen: string;
}

export interface ConversationMember {
  id: string;
  role: MemberRole;
  joinedAt: string;
  lastReadAt: string;
  user: ConversationUser;
}

export interface ConversationLastMessage {
  id: string;
  content: string;
  type: MessageType;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    avatar: string | null;
  };
}

export interface Conversation {
  id: string;
  isGroup: boolean;
  name: string | null;
  avatar: string | null;
  inviteToken: string | null;
  createdAt: string;
  updatedAt: string;
  members: ConversationMember[];
  messages: ConversationLastMessage[];
  unreadCount?: number;
}

export interface CreateConversationRequest {
  targetUserId: string;
}

export interface CreateGroupRequest {
  name: string;
  memberIds: string[];
}

export interface UpdateGroupRequest {
  name?: string;
}

export interface AddMembersRequest {
  memberIds: string[];
}

