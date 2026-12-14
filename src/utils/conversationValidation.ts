export interface CreateGroupFormErrors {
  name?: string;
  members?: string;
}

export function validateGroupName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Group name is required';
  }
  if (trimmed.length < 2) {
    return 'Group name must be at least 2 characters';
  }
  if (trimmed.length > 50) {
    return 'Group name must be at most 50 characters';
  }
  return undefined;
}

export function validateCreateGroupForm(values: {
  name: string;
  memberCount: number;
}): CreateGroupFormErrors {
  const errors: CreateGroupFormErrors = {};

  const nameError = validateGroupName(values.name);
  if (nameError) {
    errors.name = nameError;
  }

  if (values.memberCount < 2) {
    errors.members = 'Select at least 2 members to create a group';
  } else if (values.memberCount > 49) {
    errors.members = 'Group can have at most 49 other members';
  }

  return errors;
}

