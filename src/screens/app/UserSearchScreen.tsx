import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearSearch, searchUsersThunk } from '../../store/slices/userSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { AuthUser } from '../../types/auth.types';

export function UserSearchScreen({ navigation }: AppScreenProps<'UserSearch'>) {
  const dispatch = useAppDispatch();
  const { searchResults, searchMeta, searchStatus, searchError } =
    useAppSelector(state => state.user);

  const [queryText, setQueryText] = useState('');

  useEffect(() => {
    const trimmed = queryText.trim();
    if (!trimmed) {
      dispatch(clearSearch());
      return;
    }

    const timer = setTimeout(() => {
      dispatch(searchUsersThunk({ q: trimmed, page: 1, limit: 10 }));
    }, 350);

    return () => clearTimeout(timer);
  }, [dispatch, queryText]);

  const handleLoadMore = () => {
    const trimmed = queryText.trim();
    if (
      !trimmed ||
      !searchMeta?.hasNextPage ||
      searchStatus !== 'idle'
    ) {
      return;
    }

    dispatch(
      searchUsersThunk({
        q: trimmed,
        page: searchMeta.page + 1,
        limit: searchMeta.limit,
      }),
    );
  };

  const renderUserItem = ({ item }: { item: AuthUser }) => (
    <Pressable
      onPress={() => navigation.navigate('UserProfile', { user: item })}
      style={({ pressed }) => [
        styles.userCard,
        pressed && styles.userCardPressed,
      ]}>
      <UserAvatar
        name={item.name}
        avatar={item.avatar}
        size={48}
        showOnlineDot
        isOnline={item.isOnline}
      />

      <View style={styles.userInfo}>
        <View style={styles.userHeaderRow}>
          <Text style={styles.userName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text
            style={[
              styles.presenceLabel,
              item.isOnline ? styles.presenceOnline : styles.presenceOffline,
            ]}>
            {item.isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>

        <Text style={styles.userEmail} numberOfLines={1}>
          {item.email}
        </Text>

        {item.bio ? (
          <Text style={styles.userBio} numberOfLines={1}>
            {item.bio}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );

  const renderEmptyState = () => {
    if (searchStatus === 'loading') {
      return (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.emptyText}>Searching users...</Text>
        </View>
      );
    }

    if (!queryText.trim()) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>Find people</Text>
          <Text style={styles.emptyText}>
            Search by name or email to view user profiles.
          </Text>
        </View>
      );
    }

    if (searchError) {
      return null;
    }

    return (
      <View style={styles.centerBox}>
        <Text style={styles.emptyTitle}>No users found</Text>
        <Text style={styles.emptyText}>
          No accounts matched &quot;{queryText.trim()}&quot;.
        </Text>
      </View>
    );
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

        <Text style={styles.headerTitle}>Find People</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchInputBox}>
          <TextInput
            value={queryText}
            onChangeText={setQueryText}
            placeholder="Search by name or email"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {queryText.length > 0 ? (
            <Pressable
              hitSlop={8}
              onPress={() => setQueryText('')}
              style={styles.clearButton}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <FormErrorBanner message={searchError} />
      </View>

      <FlatList
        data={searchResults}
        keyExtractor={item => item.id}
        renderItem={renderUserItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={
          searchStatus === 'loadingMore' ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : undefined
        }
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
  searchSection: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  clearButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  clearText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  userCardPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  userName: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
    flex: 1,
  },
  presenceLabel: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '600',
  },
  presenceOnline: {
    color: colors.success,
  },
  presenceOffline: {
    color: colors.textMuted,
  },
  userEmail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  userBio: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});
