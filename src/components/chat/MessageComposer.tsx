import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { Message } from '../../types/message.types';

interface MessageComposerProps {
  text: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  isSending: boolean;
  replyTo: Message | null;
  editingMessage: Message | null;
  onCancelContext: () => void;
}

export function MessageComposer({
  text,
  onChangeText,
  onSend,
  isSending,
  replyTo,
  editingMessage,
  onCancelContext,
}: MessageComposerProps) {
  const trimmed = text.trim();
  const isUnchangedEdit =
    editingMessage !== null && trimmed === editingMessage.content.trim();
  const canSubmit = trimmed.length > 0 && !isSending && !isUnchangedEdit;

  return (
    <View style={styles.container}>
      {replyTo || editingMessage ? (
        <View style={styles.contextBanner}>
          <View style={styles.contextBar} />
          <View style={styles.contextTextGroup}>
            <Text style={styles.contextLabel}>
              {editingMessage
                ? 'Editing message'
                : `Replying to ${replyTo?.sender.name}`}
            </Text>
            <Text style={styles.contextPreview} numberOfLines={1}>
              {editingMessage ? editingMessage.content : replyTo?.content}
            </Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={onCancelContext}
            style={styles.cancelBtn}>
            <Text style={styles.cancelText}>×</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={onChangeText}
          placeholder={editingMessage ? 'Edit your message...' : 'Message...'}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={2000}
          editable={!isSending}
          style={styles.input}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={editingMessage ? 'Save edit' : 'Send message'}
          disabled={!canSubmit}
          onPress={onSend}
          style={({ pressed }) => [
            styles.sendButton,
            !canSubmit && styles.sendButtonDisabled,
            pressed && canSubmit && styles.sendButtonPressed,
          ]}>
          {isSending ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.sendLabel}>
              {editingMessage ? 'Save' : 'Send'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  contextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  contextBar: {
    width: 3,
    height: '100%',
    minHeight: 28,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  contextTextGroup: {
    flex: 1,
    gap: 2,
  },
  contextLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  contextPreview: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
  },
  cancelBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '700',
    includeFontPadding: false,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    color: colors.textPrimary,
    fontSize: 15,
  },
  sendButton: {
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  sendLabel: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },
});

