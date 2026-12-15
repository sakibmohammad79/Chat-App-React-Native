import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface SearchInputProps extends TextInputProps {
  value: string;
  onClear?: () => void;
  isLoading?: boolean;
  compact?: boolean;
}

export function SearchInput({
  value,
  onClear,
  isLoading = false,
  compact = false,
  style,
  onFocus,
  onBlur,
  ...rest
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        compact && styles.containerCompact,
        { borderColor: isFocused ? colors.borderFocused : colors.border },
      ]}>
      <TextInput
        value={value}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, compact && styles.inputCompact, style]}
        onFocus={e => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={e => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />

      {isLoading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : null}

      {value.length > 0 && onClear && !isLoading ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={onClear}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearPressed,
          ]}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  containerCompact: {
    minHeight: 46,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    paddingVertical: spacing.sm,
    includeFontPadding: false,
  },
  inputCompact: {
    fontSize: 14,
  },
  clearButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
  },
  clearPressed: {
    opacity: 0.75,
  },
  clearText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    includeFontPadding: false,
  },
});

