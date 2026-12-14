export interface EditProfileFormValues {
  name: string;
  bio: string;
}

export type EditProfileFormErrors = Partial<
  Record<keyof EditProfileFormValues, string>
>;

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const ALLOWED_AVATAR_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export function validateEditProfileForm(
  values: EditProfileFormValues,
): EditProfileFormErrors {
  const errors: EditProfileFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedBio = values.bio.trim();

  if (!trimmedName) {
    errors.name = 'Name is required';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (trimmedName.length > 30) {
    errors.name = 'Name must be at most 30 characters';
  }

  if (trimmedBio.length > 160) {
    errors.bio = 'Bio must be at most 160 characters';
  }

  return errors;
}

export function validateAvatarAsset(asset: {
  fileSize?: number;
  type?: string;
}): string | undefined {
  if (
    asset.type &&
    !ALLOWED_AVATAR_MIME_TYPES.includes(
      asset.type.toLowerCase() as (typeof ALLOWED_AVATAR_MIME_TYPES)[number],
    )
  ) {
    return 'Only JPG, PNG, and WebP images are allowed';
  }

  if (asset.fileSize && asset.fileSize > MAX_AVATAR_BYTES) {
    return 'Image size must be less than 2MB';
  }

  return undefined;
}

