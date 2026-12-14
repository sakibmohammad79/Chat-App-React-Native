import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { userApi } from '../../api/userApi';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  addGroupMembers,
  leaveGroupConversation,
  removeGroupMember,
  renameGroupConversation,
} from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { AuthUser } from '../../types/auth.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';
import { isUserGroupAdmin } from '../../utils/conversationHelpers';
import { validateGroupName } from '../../utils/conversationValidation';

export function GroupInfoScreen({
  navigation,
  route,
}: AppScreenProps<'GroupInfo'>) {
  const { conversationId } = route.params;
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(state => state.auth.user);
  const conversation = useAppSelector(state =>
    state.conversation.items.find(c => c.id === conversationId),
  );
  const isActionLoading =
    useAppSelector(state => state.conversation.actionStatus) === 'loading';

  const [groupName, setGroupName] = useState(conversation?.name ?? '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [actionError, setActionError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [addQuery, setAddQuery] = useState('');
  const [searchCandidates, setSearchCandidates] = useState<AuthUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (conversation?.name) {
      setGroupName(conversation.name);
    }
  }, [conversation?.name]);

  useEffect(() => {
    const trimmed = addQuery.trim();
    if (!trimmed || !conversation) {
      setSearchCandidates([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const result = await userApi.searchUsers({
          q: trimmed,
          page: 1,
          limit: 10,
        });
        if (!cancelled) {
          const existingIds = new Set(
            conversation.members.map(m => m.user.id),
          );
          setSearchCandidates(
            result.users.filter(u => !existingIds.has(u.id)),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setActionError(parseApiError(err).message);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [addQuery, conversation]);

  if (!conversation || !currentUser) {
    return null;
  }

  const isAdmin = isUserGroupAdmin(conversation, currentUser.id);
  const trimmedName = groupName.trim();
  const canSaveName =
    isAdmin &&
    trimmedName.length > 0 &&
    trimmedName !== (conversation.name ?? '');

  const handleRename = async () => {
    const error = validateGroupName(trimmedName);
    if (error) {
      setNameError(error);
      return;
    }

    setNameError(undefined);
    setActionError(null);
    setSuccessNote(null);

    try {
      await dispatch(
        renameGroupConversation({
          conversationId,
          payload: { name: trimmedName },
        }),
      ).unwrap();
      setSuccessNote('Group name updated.');
    } catch (err) {
      const parsed = err as ParsedApiError;
      setActionError(parsed.message);
    }
  };

  const handleAddMember = async (targetUser: AuthUser) => {
    setActionError(null);
    setSuccessNote(null);
    try {
      await dispatch(
        addGroupMembers({
          conversationId,
          payload: { memberIds: [targetUser.id] },
        }),
      ).unwrap();
      setAddQuery('');
      setSearchCandidates([]);
      setSuccessNote(`${targetUser.name} added to group.`);
    } catch (err) {
      setActionError((err as ParsedApiError).message);
    }
  };

  const handleRemoveMember = (targetUserId: string, targetName: string) => {
    Alert.alert('Remove member', `Remove ${targetName} from this group?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setActionError(null);
          setSuccessNote(null);
          try {
            await dispatch(
              removeGroupMember({ conversationId, userId: targetUserId }),
            ).unwrap();
            setSuccessNote(`${targetName} removed.`);
          } catch (err) {
            setActionError((err as ParsedApiError).message);
          }
        },
      },
    ]);
  };

  const handleLeaveGroup = () => {
    Alert.alert('Leave group', 'Are you sure you want to leave this group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          setActionError(null);
          try {
            await dispatch(leaveGroupConversation(conversationId)).unwrap();
            navigation.popToTop();
          } catch (err) {
            setActionError((err as ParsedApiError).message);
          }
        },
      },
    ]);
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

        <Text style={styles.headerTitle}>Group Info</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <UserAvatar
            name={conversation.name || 'Group Chat'}
            avatar={conversation.avatar}
            size={76}
          />
          <Text style={styles.groupTitle}>
            {conversation.name || 'Group Chat'}
          </Text>
          <Text style={styles.memberCount}>
            {conversation.members.length}{' '}
            {conversation.members.length === 1 ? 'member' : 'members'}
          </Text>
        </View>

        <FormErrorBanner message={actionError} />

        {successNote ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{successNote}</Text>
          </View>
        ) : null}

        {isAdmin ? (
          <View style={styles.card}>
            <AppInput
              label="Group Name"
              value={groupName}
              onChangeText={text => {
                setGroupName(text);
                if (nameError) {
                  setNameError(undefined);
                }
              }}
              error={nameError}
              editable={!isActionLoading}
              maxLength={50}
            />
            <AppButton
              label="Update Group Name"
              variant="secondary"
              disabled={!canSaveName || isActionLoading}
              loading={isActionLoading}
              onPress={handleRename}
            />
          </View>
        ) : null}

        {isAdmin ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add Members</Text>
            <View style={styles.searchBox}>
              <TextInput
                value={addQuery}
                onChangeText={setAddQuery}
                placeholder="Search user by name or email"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.searchInput}
              />
              {isSearching ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : null}
            </View>

            {searchCandidates.map(candidate => (
              <View key={candidate.id} style={styles.memberRow}>
                <UserAvatar
                  name={candidate.name}
                  avatar={candidate.avatar}
                  size={38}
                />
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{candidate.name}</Text>
                  <Text style={styles.memberEmail}>{candidate.email}</Text>
                </View>
                <Pressable
                  disabled={isActionLoading}
                  onPress={() => handleAddMember(candidate)}
                  style={styles.addBtn}>
                  <Text style={styles.addBtnText}>Add</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Members</Text>
          {conversation.members.map(member => {
            const isSelf = member.user.id === currentUser.id;
            return (
              <View key={member.id} style={styles.memberRow}>
                <UserAvatar
                  name={member.user.name}
                  avatar={member.user.avatar}
                  size={40}
                  showOnlineDot
                  isOnline={member.user.isOnline}
                />
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>
                    {member.user.name}
                    {isSelf ? ' (You)' : ''}
                  </Text>
                  <Text style={styles.memberEmail}>{member.user.email}</Text>
                </View>

                {member.role === 'ADMIN' ? (
                  <View style={styles.adminBadge}>
                    <Text style={styles.adminBadgeText}>Admin</Text>
                  </View>
                ) : null}

                {isAdmin && !isSelf ? (
                  <Pressable
                    disabled={isActionLoading}
                    onPress={() =>
                      handleRemoveMember(member.user.id, member.user.name)
                    }
                    style={styles.removeBtn}>
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </View>

        <AppButton
          label="Leave Group"
          variant="secondary"
          disabled={isActionLoading}
          loading={isActionLoading}
          onPress={handleLeaveGroup}
          style={styles.leaveButton}
        />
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
    paddingBottom: spacing.xxl,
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
  groupTitle: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  memberCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  successBanner: {
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  successText: {
    ...typography.caption,
    color: colors.success,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  memberEmail: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 12,
  },
  adminBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  adminBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  addBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  addBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  removeBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerSoft,
  },
  removeBtnText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  leaveButton: {
    borderColor: colors.danger,
  },
});

