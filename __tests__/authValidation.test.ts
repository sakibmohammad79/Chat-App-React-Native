import {
  validateLoginForm,
  validateSignUpForm,
} from '../src/utils/authValidation';
import { parseApiError } from '../src/utils/apiError';

describe('authValidation', () => {
  it('validates login form fields', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    });

    expect(
      validateLoginForm({ email: 'bad-email', password: 'secret' }),
    ).toEqual({
      email: 'Enter a valid email address',
    });

    expect(
      validateLoginForm({ email: 'user@example.com', password: 'secret' }),
    ).toEqual({});
  });

  it('validates signup form fields matching backend rules', () => {
    expect(
      validateSignUpForm({
        name: 'A',
        email: 'user@example.com',
        password: '123',
        confirmPassword: '456',
      }),
    ).toEqual({
      name: 'Name must be at least 2 characters',
      password: 'Password must be at least 6 characters',
      confirmPassword: 'Passwords do not match',
    });

    expect(
      validateSignUpForm({
        name: 'Sakib Hasan',
        email: 'user@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      }),
    ).toEqual({});
  });
});

describe('parseApiError', () => {
  it('handles network error without response', () => {
    const parsed = parseApiError({});
    expect(parsed.message).toMatch(/Unable to reach server/i);
  });

  it('extracts 422 Zod field errors', () => {
    const parsed = parseApiError({
      response: {
        status: 422,
        data: {
          success: false,
          message: 'Zod validation failed',
          errors: {
            email: ['Invalid email format'],
          },
        },
      },
    });

    expect(parsed.statusCode).toBe(422);
    expect(parsed.fieldErrors).toEqual({ email: 'Invalid email format' });
  });
});

