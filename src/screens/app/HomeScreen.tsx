import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../../components/ui/AppButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutUser } from '../../store/slices/authSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';

function formatJoinedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Active account';
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function HomeScreen({ navigation }: AppScreenProps<'Profile'>) {
  const dispatch = useAppDispatch();
  const { user, logoutStatus } = useAppSelector(state => state.auth);
  const isLoggingOut = logoutStatus === 'loading';

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="Profile"
        backLabel="Chats"
        onBack={() => navigation.goBack()}
        rightSlot={
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Online</Text>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topSection}>
          <View style={styles.profileCard}>
            <View style={styles.avatarRow}>
              <UserAvatar
                name={user.name}
                avatar={user.avatar}
                size={60}
                showOnlineDot
                isOnline={user.isOnline}
              />

              <View style={styles.identityText}>
                <Text style={styles.userName} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Account ID</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {user.id}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Member Since</Text>
              <Text style={styles.metaValue}>
                {formatJoinedDate(user.createdAt)}
              </Text>
            </View>

            {user.bio ? (
              <>
                <View style={styles.divider} />
                <View style={styles.metaColumn}>
                  <Text style={styles.metaLabel}>Bio</Text>
                  <Text style={styles.bioText}>{user.bio}</Text>
                </View>
              </>
            ) : null}
          </View>

          <View style={styles.actionsGroup}>
            <AppButton
              label="Find People"
              variant="primary"
              onPress={() => navigation.navigate('UserSearch')}
            />
            <AppButton
              label="Edit Profile"
              variant="secondary"
              onPress={() => navigation.navigate('EditProfile')}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <AppButton
            label="Sign Out"
            variant="danger"
            loading={isLoggingOut}
            disabled={isLoggingOut}
            onPress={() => dispatch(logoutUser())}
          />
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  topSection: {
    gap: spacing.xl,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.success,
  },
  statusText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    includeFontPadding: false,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  identityText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  userName: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userEmail: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaColumn: {
    gap: spacing.xs,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  metaValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    maxWidth: '62%',
  },
  bioText: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 14,
  },
  actionsGroup: {
    gap: spacing.md,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
