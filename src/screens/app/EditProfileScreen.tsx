import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { UserAvatar } from '../../components/ui/UserAvatar';
import type { AppScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  clearProfileError,
  updateMyAvatar,
  updateMyProfile,
} from '../../store/slices/userSlice';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { ParsedApiError } from '../../utils/apiError';
import {
  type EditProfileFormErrors,
  validateAvatarAsset,
  validateEditProfileForm,
} from '../../utils/userValidation';

export function EditProfileScreen({
  navigation,
}: AppScreenProps<'EditProfile'>) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const { updateProfileStatus, updateAvatarStatus } = useAppSelector(
    state => state.user,
  );

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [errors, setErrors] = useState<EditProfileFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isSavingProfile = updateProfileStatus === 'loading';
  const isUploadingAvatar = updateAvatarStatus === 'loading';
  const isBusy = isSavingProfile || isUploadingAvatar;

  useEffect(() => {
    return () => {
      dispatch(clearProfileError());
    };
  }, [dispatch]);

  if (!user) {
    return null;
  }

  const trimmedName = name.trim();
  const trimmedBio = bio.trim();
  const hasProfileChanges =
    trimmedName !== user.name || trimmedBio !== (user.bio ?? '');

  const handlePickAvatar = async () => {
    if (isBusy) {
      return;
    }

    setFormError(null);
    setSuccessMessage(null);

    const response = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.8,
      restrictMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    });

    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      setFormError(response.errorMessage || 'Unable to access photo library.');
      return;
    }

    const asset = response.assets?.[0];
    if (!asset?.uri) {
      setFormError('Selected image could not be loaded.');
      return;
    }

    const validationError = validateAvatarAsset({
      fileSize: asset.fileSize,
      type: asset.type,
    });

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      await dispatch(
        updateMyAvatar({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.fileName || `avatar-${Date.now()}.jpg`,
        }),
      ).unwrap();
      setSuccessMessage('Profile photo updated.');
    } catch (err) {
      const parsed = err as ParsedApiError;
      setFormError(parsed.message);
    }
  };

  const handleSaveProfile = async () => {
    if (isBusy || !hasProfileChanges) {
      return;
    }

    const validationErrors = validateEditProfileForm({
      name: trimmedName,
      bio: trimmedBio,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    setSuccessMessage(null);

    try {
      const payload: { name?: string; bio?: string } = {};
      if (trimmedName !== user.name) {
        payload.name = trimmedName;
      }
      if (trimmedBio !== (user.bio ?? '')) {
        payload.bio = trimmedBio;
      }

      await dispatch(updateMyProfile(payload)).unwrap();
      setSuccessMessage('Profile updated.');
    } catch (err) {
      const parsed = err as ParsedApiError;
      if (parsed.fieldErrors) {
        setErrors(prev => ({
          ...prev,
          name: parsed.fieldErrors?.name,
          bio: parsed.fieldErrors?.bio,
        }));
      }
      setFormError(parsed.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="Edit Profile" onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.avatarSection}>
            <UserAvatar name={user.name} avatar={user.avatar} size={88} />

            <Pressable
              disabled={isBusy}
              onPress={handlePickAvatar}
              style={({ pressed }) => [
                styles.photoButton,
                pressed && !isBusy && styles.photoButtonPressed,
                isBusy && styles.photoButtonDisabled,
              ]}>
              <Text style={styles.photoButtonText}>
                {isUploadingAvatar ? 'Uploading photo...' : 'Change Photo'}
              </Text>
            </Pressable>

            <Text style={styles.photoHint}>JPG, PNG, or WebP up to 2MB</Text>
          </View>

          <FormErrorBanner message={formError} />

          {successMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          <AppInput
            label="Display Name"
            placeholder="Your name (2-30 characters)"
            value={name}
            onChangeText={text => {
              setName(text);
              if (errors.name) {
                setErrors(prev => ({ ...prev, name: undefined }));
              }
              setSuccessMessage(null);
            }}
            error={errors.name}
            editable={!isBusy}
            maxLength={30}
            autoCapitalize="words"
          />

          <View style={styles.bioWrapper}>
            <AppInput
              label="Bio"
              placeholder="Tell others a bit about yourself"
              value={bio}
              onChangeText={text => {
                setBio(text);
                if (errors.bio) {
                  setErrors(prev => ({ ...prev, bio: undefined }));
                }
                setSuccessMessage(null);
              }}
              error={errors.bio}
              editable={!isBusy}
              multiline
              maxLength={160}
              style={styles.bioInput}
            />
            <Text style={styles.charCount}>{bio.trim().length}/160</Text>
          </View>

          <View style={styles.saveWrapper}>
            <AppButton
              label="Save Changes"
              onPress={handleSaveProfile}
              loading={isSavingProfile}
              disabled={isBusy || !hasProfileChanges}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  saveWrapper: {
    marginTop: spacing.xs,
  },
  avatarSection: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  photoButton: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoButtonPressed: {
    backgroundColor: colors.surfaceElevated,
  },
  photoButtonDisabled: {
    opacity: 0.6,
  },
  photoButtonText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  photoHint: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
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
  bioWrapper: {
    gap: spacing.xs,
  },
  bioInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  charCount: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
