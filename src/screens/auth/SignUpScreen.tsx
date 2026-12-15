import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthScreenLayout } from '../../components/auth/AuthScreenLayout';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import type { AuthScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearAuthError, registerUser } from '../../store/slices/authSlice';
import { colors, spacing, typography } from '../../theme/tokens';
import type { ParsedApiError } from '../../utils/apiError';
import {
  type SignUpFormErrors,
  validateSignUpForm,
} from '../../utils/authValidation';

export function SignUpScreen({ navigation }: AuthScreenProps<'SignUp'>) {
  const dispatch = useAppDispatch();
  const { registerStatus } = useAppSelector(state => state.auth);

  const emailInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const confirmPasswordInputRef =
    useRef<React.ComponentRef<typeof TextInput>>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<SignUpFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isSubmitting = registerStatus === 'loading';

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const clearFieldError = (field: keyof SignUpFormErrors) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
      dispatch(clearAuthError());
    }
  };

  const handleSignUp = async () => {
    if (isSubmitting) {
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const validationErrors = validateSignUpForm({
      name: trimmedName,
      email: trimmedEmail,
      password,
      confirmPassword,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError(null);

    try {
      await dispatch(
        registerUser({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      ).unwrap();
    } catch (err) {
      const parsed = err as ParsedApiError;
      if (parsed.fieldErrors) {
        setErrors(prev => ({
          ...prev,
          name: parsed.fieldErrors?.name,
          email: parsed.fieldErrors?.email,
          password: parsed.fieldErrors?.password,
        }));
      }
      setFormError(parsed.message);
    }
  };

  return (
    <AuthScreenLayout
      title="Create your account"
      subtitle="Join in seconds with your name, email, and a strong password."
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable
            disabled={isSubmitting}
            hitSlop={8}
            onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </Pressable>
        </View>
      }>
      <FormErrorBanner message={formError} />

      <AppInput
        label="Full Name"
        placeholder="Enter your name"
        value={name}
        onChangeText={text => {
          setName(text);
          clearFieldError('name');
        }}
        error={errors.name}
        editable={!isSubmitting}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailInputRef.current?.focus()}
      />

      <AppInput
        ref={emailInputRef}
        label="Email"
        placeholder="name@domain.com"
        value={email}
        onChangeText={text => {
          setEmail(text);
          clearFieldError('email');
        }}
        error={errors.email}
        editable={!isSubmitting}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordInputRef.current?.focus()}
      />

      <AppInput
        ref={passwordInputRef}
        label="Password"
        placeholder="At least 6 characters"
        value={password}
        onChangeText={text => {
          setPassword(text);
          clearFieldError('password');
        }}
        error={errors.password}
        isPassword
        editable={!isSubmitting}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
      />

      <AppInput
        ref={confirmPasswordInputRef}
        label="Confirm Password"
        placeholder="Re-enter your password"
        value={confirmPassword}
        onChangeText={text => {
          setConfirmPassword(text);
          clearFieldError('confirmPassword');
        }}
        error={errors.confirmPassword}
        isPassword
        editable={!isSubmitting}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={handleSignUp}
      />

      <View style={styles.submitWrapper}>
        <AppButton
          label="Create Account"
          onPress={handleSignUp}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  submitWrapper: {
    marginTop: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
});
