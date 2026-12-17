import type {
  Conversation,
  ConversationMember,
} from '../types/conversation.types';

export function getPeerMember(
  conversation: Conversation,
  currentUserId: string,
): ConversationMember | undefined {
  if (conversation.isGroup) {
    return undefined;
  }
  return conversation.members.find(m => m.user.id !== currentUserId);
}

export function getConversationDisplay(
  conversation: Conversation,
  currentUserId: string,
): {
  title: string;
  avatar: string | null;
  isOnline: boolean;
  showOnlineDot: boolean;
  subtitle: string;
} {
  if (conversation.isGroup) {
    const count = conversation.members.length;
    return {
      title: conversation.name || 'Group Chat',
      avatar: conversation.avatar,
      isOnline: false,
      showOnlineDot: false,
      subtitle: `${count} ${count === 1 ? 'member' : 'members'}`,
    };
  }

  const peer = getPeerMember(conversation, currentUserId);
  return {
    title: peer?.user.name || 'Direct Message',
    avatar: peer?.user.avatar ?? null,
    isOnline: peer?.user.isOnline ?? false,
    showOnlineDot: true,
    subtitle: peer?.user.isOnline ? 'Online' : 'Offline',
  };
}

export function getLastMessagePreview(
  conversation: Conversation,
  currentUserId: string,
): string {
  const lastMsg = conversation.messages[0];
  if (!lastMsg) {
    return 'No messages yet';
  }

  const prefix =
    lastMsg.sender.id === currentUserId
      ? 'You: '
      : conversation.isGroup
        ? `${lastMsg.sender.name.split(' ')[0]}: `
        : '';

  if (lastMsg.type === 'IMAGE') {
    return `${prefix}Sent a photo`;
  }
  if (lastMsg.type === 'FILE') {
    return `${prefix}Sent a file`;
  }
  return `${prefix}${lastMsg.content}`;
}

export function formatConversationTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const now = new Date();
  const isSameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isSameDay) {
    return date.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function isUserGroupAdmin(
  conversation: Conversation,
  userId: string,
): boolean {
  return conversation.members.some(
    m => m.user.id === userId && m.role === 'ADMIN',
  );
}

/** Filters conversations by title, member identity, or last message preview. */
export function filterConversations(
  conversations: Conversation[],
  currentUserId: string,
  query: string,
): Conversation[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return conversations;
  }

  return conversations.filter(conversation => {
    const title = getConversationDisplay(
      conversation,
      currentUserId,
    ).title.toLowerCase();
    if (title.includes(normalized)) {
      return true;
    }

    const preview = getLastMessagePreview(
      conversation,
      currentUserId,
    ).toLowerCase();
    if (preview.includes(normalized)) {
      return true;
    }

    return conversation.members.some(
      member =>
        member.user.id !== currentUserId &&
        (member.user.name.toLowerCase().includes(normalized) ||
          member.user.email.toLowerCase().includes(normalized)),
    );
  });
}

