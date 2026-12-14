export const colors = {
  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1E293B',
  border: '#263248',
  borderFocused: '#3B82F6',
  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primarySoft: 'rgba(59, 130, 246, 0.14)',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.14)',
  success: '#22C55E',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  hero: {
    fontSize: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    lineHeight: 36,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '500' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
} as const;

