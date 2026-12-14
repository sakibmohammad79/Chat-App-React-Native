import {
  MAX_AVATAR_BYTES,
  validateAvatarAsset,
  validateEditProfileForm,
} from '../src/utils/userValidation';

describe('userValidation', () => {
  it('validates edit profile fields matching backend limits', () => {
    expect(validateEditProfileForm({ name: 'A', bio: 'hello' })).toEqual({
      name: 'Name must be at least 2 characters',
    });

    expect(
      validateEditProfileForm({ name: 'A'.repeat(31), bio: '' }),
    ).toEqual({
      name: 'Name must be at most 30 characters',
    });

    expect(
      validateEditProfileForm({ name: 'Sakib', bio: 'B'.repeat(161) }),
    ).toEqual({
      bio: 'Bio must be at most 160 characters',
    });

    expect(
      validateEditProfileForm({ name: 'Sakib', bio: 'Building chat app' }),
    ).toEqual({});
  });

  it('validates avatar mime type and max size', () => {
    expect(
      validateAvatarAsset({ type: 'image/gif', fileSize: 1000 }),
    ).toBe('Only JPG, PNG, and WebP images are allowed');

    expect(
      validateAvatarAsset({
        type: 'image/png',
        fileSize: MAX_AVATAR_BYTES + 1,
      }),
    ).toBe('Image size must be less than 2MB');

    expect(
      validateAvatarAsset({ type: 'image/jpeg', fileSize: 500000 }),
    ).toBeUndefined();
  });
});

