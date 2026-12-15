import React from 'react';
import {
  Image,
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

const WELCOME_HERO = require('../../assets/images/welcome-hero.jpg');

const HIGHLIGHTS = [
  'Instant 1-to-1 and group messaging',
  'Real-time typing, seen status, and presence',
  'Private, token-secured sessions',
] as const;

export function WelcomeScreen({ navigation }: AuthScreenProps<'Welcome'>) {
  const { height } = useWindowDimensions();
  const isCompact = height < 700;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isCompact && styles.scrollContentCompact,
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View
          style={[
            styles.innerContainer,
            isCompact && styles.innerContainerCompact,
          ]}>
          <View style={styles.topGroup}>
            <View style={styles.brandRow}>
              <BrandMark size={36} />
              <View style={styles.brandBadge}>
                <Text style={styles.brandBadgeText}>CHAT APP</Text>
              </View>
            </View>

            <View
              style={[
                styles.heroCard,
                isCompact && styles.heroCardCompact,
              ]}>
              <Image
                source={WELCOME_HERO}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
                style={styles.heroImage}
              />
            </View>

            <View style={styles.heroTextGroup}>
              <Text style={[styles.title, isCompact && styles.titleCompact]}>
                Simple, fast messaging built for everyday talk.
              </Text>

              <Text style={styles.subtitle}>
                Connect with friends and teams in a calm, distraction-free
                space.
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  scrollContentCompact: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  innerContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  innerContainerCompact: {
    gap: spacing.md,
  },
  topGroup: {
    gap: spacing.md + 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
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
    includeFontPadding: false,
  },
  heroCard: {
    width: '100%',
    height: 196,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.24)',
  },
  heroCardCompact: {
    height: 156,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTextGroup: {
    gap: spacing.sm,
  },
  title: {
    ...typography.hero,
    fontSize: 27,
    lineHeight: 33,
    color: colors.textPrimary,
  },
  titleCompact: {
    fontSize: 24,
    lineHeight: 30,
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    gap: spacing.sm + 2,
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
