import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme/tokens';
import { BackButton } from './BackButton';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({
  title,
  onBack,
  backLabel = 'Back',
  rightSlot,
}: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.leftGroup}>
        {onBack ? <BackButton onPress={onBack} label={backLabel} /> : null}

        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {rightSlot ? <View style={styles.rightGroup}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  leftGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    flex: 1,
    includeFontPadding: false,
  },
  rightGroup: {
    flexShrink: 0,
  },
});
