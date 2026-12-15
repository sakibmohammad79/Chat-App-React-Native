import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthScreenLayout } from '../../components/auth/AuthScreenLayout';
import { AppButton } from '../../components/ui/AppButton';
import { AppInput } from '../../components/ui/AppInput';
import { FormErrorBanner } from '../../components/ui/FormErrorBanner';
import type { AuthScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearAuthError, loginUser } from '../../store/slices/authSlice';
import { colors, spacing, typography } from '../../theme/tokens';
import type { ParsedApiError } from '../../utils/apiError';
import {
  type LoginFormErrors,
  validateLoginForm,
} from '../../utils/authValidation';

export function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { loginStatus, error: authError } = useAppSelector(state => state.auth);
  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isSubmitting = loginStatus === 'loading';

  useEffect(() => {
    if (authError && !formError) {
      setFormError(authError.message);
    }
  }, [authError, formError]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const clearFieldError = (field: keyof LoginFormErrors) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
      dispatch(clearAuthError());
    }
  };

  const handleLogin = async () => {
    if (isSubmitting) {
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const validationErrors = validateLoginForm({
      email: trimmedEmail,
      password,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError(null);

    try {
      await dispatch(
        loginUser({
          email: trimmedEmail,
          password,
        }),
      ).unwrap();
    } catch (err) {
      const parsed = err as ParsedApiError;
      if (parsed.fieldErrors) {
        setErrors(prev => ({
          ...prev,
          email: parsed.fieldErrors?.email,
          password: parsed.fieldErrors?.password,
        }));
      }
      setFormError(parsed.message);
    }
  };

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in with your email and password to continue."
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don&apos;t have an account? </Text>
          <Pressable
            disabled={isSubmitting}
            hitSlop={8}
            onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.footerLink}>Create Account</Text>
          </Pressable>
        </View>
      }>
      <FormErrorBanner message={formError} />

      <AppInput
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
        placeholder="Enter your password"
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
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
      />

      <View style={styles.submitWrapper}>
        <AppButton
          label="Sign In"
          onPress={handleLogin}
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
