import type { Message, MessageReaction } from '../types/message.types';

export const QUICK_REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'] as const;

export interface GroupedReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export function groupReactions(
  reactions: MessageReaction[],
  currentUserId: string,
): GroupedReaction[] {
  const map = new Map<string, { count: number; reactedByMe: boolean }>();

  for (const reaction of reactions) {
    const existing = map.get(reaction.emoji);
    const isMine = reaction.userId === currentUserId;
    if (existing) {
      existing.count += 1;
      if (isMine) {
        existing.reactedByMe = true;
      }
    } else {
      map.set(reaction.emoji, { count: 1, reactedByMe: isMine });
    }
  }

  return Array.from(map.entries()).map(([emoji, info]) => ({
    emoji,
    count: info.count,
    reactedByMe: info.reactedByMe,
  }));
}

export function formatMessageTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function canEditMessage(
  message: Message,
  currentUserId: string,
): boolean {
  return (
    !message.isDeleted &&
    message.type === 'TEXT' &&
    message.sender.id === currentUserId
  );
}

export function canDeleteMessage(
  message: Message,
  currentUserId: string,
  isGroupAdmin: boolean,
): boolean {
  if (message.isDeleted) {
    return false;
  }
  return message.sender.id === currentUserId || isGroupAdmin;
}

