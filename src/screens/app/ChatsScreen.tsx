import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { SearchInput } from '../../components/ui/SearchInput';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchConversations } from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { filterConversations } from '../../utils/conversationHelpers';

const EMPTY_HERO = require('../../assets/images/welcome-hero.jpg');

export function ChatsScreen({ navigation }: AppScreenProps<'Chats'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const { items, listStatus, listError } = useAppSelector(
    state => state.conversation,
  );
  const connectionStatus = useAppSelector(
    state => state.realtime.connectionStatus,
  );
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchConversations({ silent: items.length > 0 }));
    }, [dispatch, items.length]),
  );

  const filteredItems = useMemo(() => {
    if (!user) {
      return [];
    }
    return filterConversations(items, user.id, searchQuery);
  }, [items, searchQuery, user]);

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

    if (items.length > 0 && searchQuery.trim().length > 0) {
      return (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No matching chats</Text>
          <Text style={styles.emptySubtitle}>
            No conversations matched &quot;{searchQuery.trim()}&quot;.
          </Text>
          <View style={styles.emptyActions}>
            <AppButton
              label="Clear Search"
              variant="secondary"
              onPress={() => setSearchQuery('')}
            />
          </View>
        </View>
      );
    }

    return (
      <View style={styles.emptyBox}>
        <View style={styles.emptyHeroFrame}>
          <Image
            source={EMPTY_HERO}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            style={styles.emptyHeroImage}
          />
        </View>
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
          <View style={styles.headerTextGroup}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Chats
            </Text>
            <View style={styles.subtitleRow}>
              <View
                style={[
                  styles.connectionDot,
                  connectionStatus === 'connected'
                    ? styles.dotLive
                    : connectionStatus === 'connecting'
                      ? styles.dotConnecting
                      : styles.dotOffline,
                ]}
              />
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {user.name} ·{' '}
                {connectionStatus === 'connected'
                  ? 'Live'
                  : connectionStatus === 'connecting'
                    ? 'Connecting...'
                    : 'Offline'}
              </Text>
            </View>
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

      {items.length > 0 ? (
        <View style={styles.searchWrapper}>
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={() => setSearchQuery('')}
            placeholder="Search chats or messages..."
            returnKeyType="search"
          />
        </View>
      ) : null}

      {listError ? (
        <View style={styles.errorWrapper}>
          <FormErrorBanner message={listError} />
        </View>
      ) : null}

      <FlatList
        data={filteredItems}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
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
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    minWidth: 0,
  },
  headerTextGroup: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headerTitle: {
    ...typography.title,
    color: colors.textPrimary,
    includeFontPadding: false,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  connectionDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
  },
  dotLive: {
    backgroundColor: colors.success,
  },
  dotConnecting: {
    backgroundColor: colors.primary,
  },
  dotOffline: {
    backgroundColor: colors.textMuted,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 12,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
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
    includeFontPadding: false,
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
    includeFontPadding: false,
  },
  searchWrapper: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  errorWrapper: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  emptyHeroFrame: {
    width: '100%',
    maxWidth: 260,
    height: 146,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.24)',
    backgroundColor: colors.background,
    marginBottom: spacing.xs,
  },
  emptyHeroImage: {
    width: '100%',
    height: '100%',
  },
  emptyTitle: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyActions: {
    width: '100%',
    maxWidth: 320,
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
