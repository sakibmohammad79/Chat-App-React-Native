import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { createGroupConversation } from '../../store/slices/conversationSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { AuthUser } from '../../types/auth.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';
import { validateCreateGroupForm } from '../../utils/conversationValidation';

export function CreateGroupScreen({
  navigation,
}: AppScreenProps<'CreateGroup'>) {
  const dispatch = useAppDispatch();
  const isCreating =
    useAppSelector(state => state.conversation.actionStatus) === 'loading';

  const [groupName, setGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [candidates, setCandidates] = useState<AuthUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<AuthUser[]>([]);
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setCandidates([]);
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
          limit: 15,
        });
        if (!cancelled) {
          setCandidates(result.users);
        }
      } catch (err) {
        if (!cancelled) {
          setFormError(parseApiError(err).message);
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
  }, [searchQuery]);

  const toggleMember = (user: AuthUser) => {
    setFormError(null);
    setSelectedUsers(prev => {
      const exists = prev.some(item => item.id === user.id);
      if (exists) {
        return prev.filter(item => item.id !== user.id);
      }
      if (prev.length >= 49) {
        setFormError('Group can have at most 49 other members.');
        return prev;
      }
      return [...prev, user];
    });
  };

  const handleCreateGroup = async () => {
    if (isCreating) {
      return;
    }

    const trimmedName = groupName.trim();
    const validation = validateCreateGroupForm({
      name: trimmedName,
      memberCount: selectedUsers.length,
    });

    if (validation.name || validation.members) {
      setNameError(validation.name);
      if (validation.members) {
        setFormError(validation.members);
      }
      return;
    }

    setNameError(undefined);
    setFormError(null);

    try {
      const created = await dispatch(
        createGroupConversation({
          name: trimmedName,
          memberIds: selectedUsers.map(u => u.id),
        }),
      ).unwrap();

      navigation.replace('ConversationDetail', {
        conversationId: created.id,
      });
    } catch (err) {
      const parsed = err as ParsedApiError;
      if (parsed.fieldErrors?.name) {
        setNameError(parsed.fieldErrors.name);
      }
      setFormError(parsed.message);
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

        <Text style={styles.headerTitle}>New Group</Text>
      </View>

      <View style={styles.formSection}>
        <FormErrorBanner message={formError} />

        <AppInput
          label="Group Name"
          placeholder="e.g. Project Team"
          value={groupName}
          onChangeText={text => {
            setGroupName(text);
            if (nameError) {
              setNameError(undefined);
            }
          }}
          error={nameError}
          editable={!isCreating}
          maxLength={50}
        />

        <View style={styles.membersHeader}>
          <Text style={styles.sectionLabel}>
            Members ({selectedUsers.length} selected, min 2)
          </Text>
        </View>

        {selectedUsers.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}>
            {selectedUsers.map(member => (
              <Pressable
                key={member.id}
                onPress={() => toggleMember(member)}
                style={styles.memberChip}>
                <Text style={styles.memberChipText}>{member.name}</Text>
                <Text style={styles.memberChipRemove}>×</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.searchBox}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search people to add..."
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
          {isSearching ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : null}
        </View>
      </View>

      <FlatList
        data={candidates}
        keyExtractor={item => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSelected = selectedUsers.some(u => u.id === item.id);
          return (
            <Pressable
              onPress={() => toggleMember(item)}
              style={({ pressed }) => [
                styles.candidateRow,
                isSelected && styles.candidateRowSelected,
                pressed && styles.candidateRowPressed,
              ]}>
              <UserAvatar name={item.name} avatar={item.avatar} size={42} />
              <View style={styles.candidateInfo}>
                <Text style={styles.candidateName}>{item.name}</Text>
                <Text style={styles.candidateEmail}>{item.email}</Text>
              </View>
              <View
                style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                {isSelected ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              {searchQuery.trim()
                ? isSearching
                  ? 'Searching...'
                  : 'No matching users found.'
                : 'Type a name or email above to add members.'}
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <AppButton
          label={`Create Group (${selectedUsers.length})`}
          onPress={handleCreateGroup}
          loading={isCreating}
          disabled={isCreating}
        />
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
  formSection: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  membersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipsRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  memberChipText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  memberChipRemove: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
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
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  candidateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  candidateRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  candidateRowPressed: {
    opacity: 0.85,
  },
  candidateInfo: {
    flex: 1,
    gap: 2,
  },
  candidateName: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  candidateEmail: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});

