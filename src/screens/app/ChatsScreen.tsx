import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConversationListItem } from '../../components/chat/ConversationListItem';
import { AppButton } from '../../components/ui/AppButton';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchConversations } from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';

export function ChatsScreen({ navigation }: AppScreenProps<'Chats'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const { items, listStatus, listError } = useAppSelector(
    state => state.conversation,
  );
  const connectionStatus = useAppSelector(
    state => state.realtime.connectionStatus,
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchConversations({ silent: items.length > 0 }));
    }, [dispatch, items.length]),
  );

  if (!user) {
    return null;
  }

  const renderEmpty = () => {
    if (listStatus === 'loading') {
      return (
        <View style={styles.emptyBox}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Loading conversations...</Text>
        </View>
      );
    }

    if (listError) {
      return (
        <View style={styles.emptyBox}>
          <AppButton
            label="Retry"
            variant="secondary"
            onPress={() => dispatch(fetchConversations())}
          />
        </View>
      );
    }

    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>No conversations yet</Text>
        <Text style={styles.emptySubtitle}>
          Start a 1-to-1 chat or create a group with your contacts.
        </Text>
        <View style={styles.emptyActions}>
          <AppButton
            label="Find People"
            variant="primary"
            onPress={() => navigation.navigate('UserSearch')}
          />
          <AppButton
            label="Create Group"
            variant="secondary"
            onPress={() => navigation.navigate('CreateGroup')}
          />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => navigation.navigate('Profile')}>
            <UserAvatar
              name={user.name}
              avatar={user.avatar}
              size={40}
              showOnlineDot
              isOnline={user.isOnline}
            />
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>Chats</Text>
            <Text style={styles.headerSubtitle}>
              {user.name} ·{' '}
              {connectionStatus === 'connected'
                ? 'Live'
                : connectionStatus === 'connecting'
                  ? 'Connecting...'
                  : 'Offline'}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => navigation.navigate('UserSearch')}
            style={({ pressed }) => [
              styles.actionChip,
              pressed && styles.actionChipPressed,
            ]}>
            <Text style={styles.actionChipText}>Find</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('CreateGroup')}
            style={({ pressed }) => [
              styles.actionChipPrimary,
              pressed && styles.actionChipPrimaryPressed,
            ]}>
            <Text style={styles.actionChipPrimaryText}>+ Group</Text>
          </Pressable>
        </View>
      </View>

      {listError ? (
        <View style={styles.errorWrapper}>
          <FormErrorBanner message={listError} />
        </View>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ConversationListItem
            conversation={item}
            currentUserId={user.id}
            onPress={() =>
              navigation.navigate('ConversationDetail', {
                conversationId: item.id,
              })
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={listStatus === 'refreshing'}
            onRefresh={() => {
              dispatch(fetchConversations({ silent: true }));
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={renderEmpty}
      />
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
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  headerTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionChipPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  actionChipText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  actionChipPrimary: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  actionChipPrimaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  actionChipPrimaryText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  errorWrapper: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    gap: spacing.md,
  },
  emptyTitle: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyActions: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
