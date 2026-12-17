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

export type ChatFeedItem =
  | { kind: 'message'; id: string; message: Message }
  | { kind: 'date'; id: string; label: string };

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formats a message timestamp into Today, Yesterday, or short calendar date. */
export function formatMessageDateLabel(
  isoDate: string,
  now: Date = new Date(),
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const targetKey = getLocalDateKey(date);
  const todayKey = getLocalDateKey(now);
  if (targetKey === todayKey) {
    return 'Today';
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (targetKey === getLocalDateKey(yesterday)) {
    return 'Yesterday';
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString(
    undefined,
    sameYear
      ? { month: 'short', day: 'numeric' }
      : { year: 'numeric', month: 'short', day: 'numeric' },
  );
}

/** Interleaves date dividers into chronological messages and returns inverted list order. */
export function buildInvertedChatItems(
  messages: Message[],
  now: Date = new Date(),
): ChatFeedItem[] {
  const items: ChatFeedItem[] = [];
  let lastDateKey: string | null = null;

  for (const message of messages) {
    const parsed = new Date(message.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      const dateKey = getLocalDateKey(parsed);
      if (dateKey !== lastDateKey) {
        lastDateKey = dateKey;
        const label = formatMessageDateLabel(message.createdAt, now);
        if (label) {
          items.push({
            kind: 'date',
            id: `date-${dateKey}`,
            label,
          });
        }
      }
    }

    items.push({
      kind: 'message',
      id: message.id,
      message,
    });
  }

  return items.reverse();
}

