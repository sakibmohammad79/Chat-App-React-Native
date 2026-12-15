import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface BackButtonProps {
  onPress: () => void;
  label?: string;
}

export function BackButton({ onPress, label }: BackButtonProps) {
  const isIconOnly = !label;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isIconOnly && styles.buttonIconOnly,
        pressed && styles.pressed,
      ]}>
      <View style={styles.chevronBox}>
        <View style={styles.chevron} />
      </View>

      {label ? <Text style={styles.label}>{label}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    minHeight: 36,
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonIconOnly: {
    width: 38,
    height: 38,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: radius.md,
  },
  pressed: {
    backgroundColor: colors.surfaceElevated,
  },
  chevronBox: {
    width: 12,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    width: 8,
    height: 8,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.textPrimary,
    transform: [{ rotate: '45deg' }],
    marginLeft: 3,
  },
  label: {
    ...typography.caption,
    lineHeight: 16,
    color: colors.textPrimary,
    fontWeight: '600',
    includeFontPadding: false,
  },
});

