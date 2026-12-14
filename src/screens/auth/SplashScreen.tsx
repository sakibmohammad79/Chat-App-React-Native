import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/auth/BrandMark';
import { colors, spacing } from '../../theme/tokens';

export function SplashScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <BrandMark />
        <ActivityIndicator
          size="small"
          color={colors.primary}
          style={styles.loader}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  loader: {
    marginTop: spacing.xs,
  },
});

