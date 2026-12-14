import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '../../components/auth/BrandMark';
import { AppButton } from '../../components/ui/AppButton';
import type { AuthScreenProps } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const HIGHLIGHTS = [
  'Instant 1-to-1 and group messaging',
  'Real-time typing, seen status, and presence',
  'Private, token-secured sessions',
] as const;

export function WelcomeScreen({ navigation }: AuthScreenProps<'Welcome'>) {
  const { height } = useWindowDimensions();
  const isCompact = height < 680;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isCompact && styles.scrollContentCompact,
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={styles.heroSection}>
          <BrandMark />

          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>CHAT APP</Text>
          </View>

          <Text style={styles.title}>
            Simple, fast messaging{'\n'}built for everyday talk.
          </Text>

          <Text style={styles.subtitle}>
            Connect with friends and teams in real time with a clean,
            distraction-free workspace.
          </Text>
        </View>

        <View style={styles.highlightsCard}>
          {HIGHLIGHTS.map(item => (
            <View key={item} style={styles.highlightRow}>
              <View style={styles.highlightDot} />
              <Text style={styles.highlightText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actionsSection}>
          <AppButton
            label="Create Account"
            variant="primary"
            onPress={() => navigation.navigate('SignUp')}
          />

          <AppButton
            label="Sign In"
            variant="secondary"
            onPress={() => navigation.navigate('Login')}
          />

          <Text style={styles.footerNote}>
            Secure session powered by encrypted access tokens.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  scrollContentCompact: {
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  heroSection: {
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  brandBadge: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brandBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    ...typography.hero,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.subtitle,
    color: colors.textSecondary,
  },
  highlightsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  highlightDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  highlightText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    fontSize: 14,
  },
  actionsSection: {
    gap: spacing.md,
  },
  footerNote: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
