import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../../components/ui/AppButton';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { createPrivateConversation } from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { ParsedApiError } from '../../utils/apiError';

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unknown';
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function UserProfileScreen({
  navigation,
  route,
}: AppScreenProps<'UserProfile'>) {
  const { user } = route.params;
  const dispatch = useAppDispatch();
  const currentUserId = useAppSelector(state => state.auth.user?.id);
  const isStartingChat =
    useAppSelector(state => state.conversation.actionStatus) === 'loading';
  const [chatError, setChatError] = useState<string | null>(null);

  const isSelf = currentUserId === user.id;

  const handleStartChat = async () => {
    if (isStartingChat || isSelf) {
      return;
    }
    setChatError(null);

    try {
      const conversation = await dispatch(
        createPrivateConversation(user.id),
      ).unwrap();

      navigation.navigate('ConversationDetail', {
        conversationId: conversation.id,
      });
    } catch (err) {
      setChatError((err as ParsedApiError).message);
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
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <Text style={styles.headerTitle}>User Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <UserAvatar
            name={user.name}
            avatar={user.avatar}
            size={84}
            showOnlineDot
            isOnline={user.isOnline}
          />

          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>

          <View style={styles.statusBadge}>
            <View
              style={[
                styles.statusDot,
                user.isOnline ? styles.dotOnline : styles.dotOffline,
              ]}
            />
            <Text style={styles.statusText}>
              {user.isOnline
                ? 'Online'
                : `Last seen ${formatDate(user.lastSeen)}`}
            </Text>
          </View>
        </View>

        <FormErrorBanner message={chatError} />

        {!isSelf ? (
          <AppButton
            label="Message"
            variant="primary"
            loading={isStartingChat}
            disabled={isStartingChat}
            onPress={handleStartChat}
          />
        ) : null}

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Member Since</Text>
            <Text style={styles.detailValue}>{formatDate(user.createdAt)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailColumn}>
            <Text style={styles.detailLabel}>Bio</Text>
            <Text style={styles.bioText}>
              {user.bio ? user.bio : 'No bio added'}
            </Text>
          </View>
        </View>
      </ScrollView>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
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
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  headerTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.xs + 2,
  },
  name: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  email: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
  statusBadge: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  dotOnline: {
    backgroundColor: colors.success,
  },
  dotOffline: {
    backgroundColor: colors.textMuted,
  },
  statusText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  detailsCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  detailColumn: {
    gap: spacing.xs,
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  detailValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  bioText: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 14,
  },
});
