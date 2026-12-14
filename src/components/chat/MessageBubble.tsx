import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { Message } from '../../types/message.types';
import {
  formatMessageTime,
  groupReactions,
} from '../../utils/messageHelpers';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  isGroup: boolean;
  currentUserId: string;
  onLongPress: (message: Message) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
}

export function MessageBubble({
  message,
  isMine,
  isGroup,
  currentUserId,
  onLongPress,
  onToggleReaction,
}: MessageBubbleProps) {
  const reactions = message.isDeleted
    ? []
    : groupReactions(message.reactions, currentUserId);

  return (
    <View
      style={[
        styles.wrapper,
        isMine ? styles.wrapperMine : styles.wrapperOther,
      ]}>
      <Pressable
        onLongPress={() => onLongPress(message)}
        delayLongPress={250}
        style={({ pressed }) => [
          styles.bubble,
          isMine ? styles.bubbleMine : styles.bubbleOther,
          message.isDeleted && styles.bubbleDeleted,
          pressed && styles.bubblePressed,
        ]}>
        {!isMine && isGroup ? (
          <Text style={styles.senderName} numberOfLines={1}>
            {message.sender.name}
          </Text>
        ) : null}

        {message.replyTo && !message.isDeleted ? (
          <View
            style={[
              styles.replyBox,
              isMine ? styles.replyBoxMine : styles.replyBoxOther,
            ]}>
            <Text
              style={[
                styles.replyAuthor,
                isMine && styles.replyAuthorMine,
              ]}
              numberOfLines={1}>
              {message.replyTo.sender.name}
            </Text>
            <Text
              style={[
                styles.replyText,
                isMine && styles.replyTextMine,
                message.replyTo.isDeleted && styles.italicText,
              ]}
              numberOfLines={2}>
              {message.replyTo.isDeleted
                ? 'This message was deleted'
                : message.replyTo.content}
            </Text>
          </View>
        ) : null}

        <Text
          style={[
            styles.content,
            isMine ? styles.contentMine : styles.contentOther,
            message.isDeleted && styles.contentDeleted,
          ]}>
          {message.content}
        </Text>

        <View style={styles.metaRow}>
          {message.isEdited && !message.isDeleted ? (
            <Text
              style={[
                styles.metaText,
                isMine ? styles.metaMine : styles.metaOther,
              ]}>
              Edited
            </Text>
          ) : null}
          <Text
            style={[
              styles.metaText,
              isMine ? styles.metaMine : styles.metaOther,
            ]}>
            {formatMessageTime(message.createdAt)}
          </Text>
        </View>
      </Pressable>

      {reactions.length > 0 ? (
        <View
          style={[
            styles.reactionsRow,
            isMine ? styles.reactionsMine : styles.reactionsOther,
          ]}>
          {reactions.map(item => (
            <Pressable
              key={item.emoji}
              onPress={() => onToggleReaction(message.id, item.emoji)}
              style={[
                styles.reactionChip,
                item.reactedByMe && styles.reactionChipMine,
              ]}>
              <Text style={styles.reactionEmoji}>{item.emoji}</Text>
              <Text style={styles.reactionCount}>{item.count}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 3,
    maxWidth: '82%',
  },
  wrapperMine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  wrapperOther: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 2,
    gap: spacing.xs,
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleDeleted: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubblePressed: {
    opacity: 0.9,
  },
  senderName: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  replyBox: {
    borderLeftWidth: 3,
    paddingLeft: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 2,
  },
  replyBoxMine: {
    borderLeftColor: 'rgba(255, 255, 255, 0.75)',
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  replyBoxOther: {
    borderLeftColor: colors.primary,
    backgroundColor: colors.background,
  },
  replyAuthor: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  replyAuthorMine: {
    color: colors.white,
  },
  replyText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  replyTextMine: {
    color: 'rgba(255, 255, 255, 0.85)',
  },
  italicText: {
    fontStyle: 'italic',
  },
  content: {
    fontSize: 15,
    lineHeight: 21,
  },
  contentMine: {
    color: colors.white,
  },
  contentOther: {
    color: colors.textPrimary,
  },
  contentDeleted: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  metaText: {
    fontSize: 11,
  },
  metaMine: {
    color: 'rgba(255, 255, 255, 0.78)',
  },
  metaOther: {
    color: colors.textMuted,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  reactionsMine: {
    justifyContent: 'flex-end',
  },
  reactionsOther: {
    justifyContent: 'flex-start',
  },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reactionChipMine: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  reactionEmoji: {
    fontSize: 13,
  },
  reactionCount: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});

