import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { Message } from '../../types/message.types';
import {
  canDeleteMessage,
  canEditMessage,
  QUICK_REACTION_EMOJIS,
} from '../../utils/messageHelpers';

interface MessageActionModalProps {
  message: Message | null;
  currentUserId: string;
  isGroupAdmin: boolean;
  onClose: () => void;
  onSelectEmoji: (messageId: string, emoji: string) => void;
  onReply: (message: Message) => void;
  onEdit: (message: Message) => void;
  onDelete: (message: Message) => void;
}

export function MessageActionModal({
  message,
  currentUserId,
  isGroupAdmin,
  onClose,
  onSelectEmoji,
  onReply,
  onEdit,
  onDelete,
}: MessageActionModalProps) {
  if (!message || message.isDeleted) {
    return null;
  }

  const allowEdit = canEditMessage(message, currentUserId);
  const allowDelete = canDeleteMessage(message, currentUserId, isGroupAdmin);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.emojiBar}>
            {QUICK_REACTION_EMOJIS.map(emoji => (
              <Pressable
                key={emoji}
                onPress={() => {
                  onSelectEmoji(message.id, emoji);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.emojiBtn,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.emojiText}>{emoji}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={() => {
              onReply(message);
              onClose();
            }}
            style={({ pressed }) => [
              styles.actionRow,
              pressed && styles.actionPressed,
            ]}>
            <Text style={styles.actionText}>Reply</Text>
          </Pressable>

          {allowEdit ? (
            <Pressable
              onPress={() => {
                onEdit(message);
                onClose();
              }}
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.actionPressed,
              ]}>
              <Text style={styles.actionText}>Edit Message</Text>
            </Pressable>
          ) : null}

          {allowDelete ? (
            <Pressable
              onPress={() => {
                onDelete(message);
                onClose();
              }}
              style={({ pressed }) => [
                styles.actionRow,
                pressed && styles.actionPressed,
              ]}>
              <Text style={[styles.actionText, styles.deleteText]}>
                Delete Message
              </Text>
            </Pressable>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  emojiBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
  },
  emojiBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.92 }],
  },
  emojiText: {
    fontSize: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  actionRow: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  actionPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  actionText: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  deleteText: {
    color: colors.danger,
  },
});

