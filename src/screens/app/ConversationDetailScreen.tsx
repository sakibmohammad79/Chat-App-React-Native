import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchConversationById,
  markConversationRead,
} from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import {
  getConversationDisplay,
  getLastMessagePreview,
  getPeerMember,
} from '../../utils/conversationHelpers';

export function ConversationDetailScreen({
  navigation,
  route,
}: AppScreenProps<'ConversationDetail'>) {
  const { conversationId } = route.params;
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(state => state.auth.user);
  const conversation = useAppSelector(state =>
    state.conversation.items.find(c => c.id === conversationId),
  );

  useEffect(() => {
    if (!conversation) {
      dispatch(fetchConversationById(conversationId));
    }
  }, [conversation, conversationId, dispatch]);

  useEffect(() => {
    if (conversation && (conversation.unreadCount ?? 0) > 0) {
      dispatch(markConversationRead(conversationId));
    }
  }, [conversation, conversationId, dispatch]);

  if (!currentUser || !conversation) {
    return null;
  }

  const display = getConversationDisplay(conversation, currentUser.id);
  const peer = getPeerMember(conversation, currentUser.id);

  const handleOpenInfo = () => {
    if (conversation.isGroup) {
      navigation.navigate('GroupInfo', { conversationId: conversation.id });
    } else if (peer) {
      navigation.navigate('UserProfile', {
        user: {
          ...peer.user,
          bio: null,
          createdAt: peer.joinedAt,
          updatedAt: peer.joinedAt,
        },
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backPressed,
          ]}>
          <Text style={styles.backText}>←</Text>
        </Pressable>

        <Pressable style={styles.headerCenter} onPress={handleOpenInfo}>
          <UserAvatar
            name={display.title}
            avatar={display.avatar}
            size={40}
            showOnlineDot={display.showOnlineDot}
            isOnline={display.isOnline}
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {display.title}
            </Text>
            <Text style={styles.headerSubtitle}>{display.subtitle}</Text>
          </View>
        </Pressable>

        {conversation.isGroup ? (
          <Pressable
            onPress={handleOpenInfo}
            style={({ pressed }) => [
              styles.infoBtn,
              pressed && styles.backPressed,
            ]}>
            <Text style={styles.infoBtnText}>Group</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Conversation Ready</Text>
          <Text style={styles.summaryMeta}>
            ID: {conversation.id}
          </Text>
          <Text style={styles.summaryPreview}>
            Latest: {getLastMessagePreview(conversation, currentUser.id)}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  backText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  infoBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoBtnText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  summaryTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 17,
  },
  summaryMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  summaryPreview: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
});

