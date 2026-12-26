import { Platform, ViewStyle } from 'react-native';

export const COLORS = {
  primary: '#0D9488',
  primaryDark: '#0F766E',
  primarySoft: '#F0FDFA',
  primaryPill: '#CCFBF1',
  primaryRing: '#99F6E4',
  primaryGlow: '#E6FAF7',

  dark: '#111827',
  darkMuted: '#1E293B',

  bg: '#F8FAFB',
  card: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  surfaceSubtle: '#F4F7F8',
  border: '#E5EBF0',
  borderStrong: '#CBD5E1',

  text: '#111827',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',

  disabledBg: '#E2E8F0',
  disabledText: '#94A3B8',

  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  amberText: '#92400E',
  amberIcon: '#D97706',

  // Verdict tokens
  avoid: '#DC2626',
  avoidBg: '#FEE2E2',
  avoidSoft: '#FEF2F2',
  avoidBorder: '#FECACA',
  avoidText: '#991B1B',

  caution: '#D97706',
  cautionBg: '#FEF3C7',
  cautionSoft: '#FFFBEB',
  cautionBorder: '#FDE68A',
  cautionText: '#92400E',

  safe: '#059669',
  safeBg: '#DCFCE7',
  safeSoft: '#F0FDF4',
  safeBorder: '#BBF7D0',
  safeText: '#166534',

  white: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export const RADII = {
  xs: 8,
  sm: 12,
  input: 14,
  button: 16,
  card: 18,
  hero: 22,
  sheet: 26,
  pill: 999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const SHADOWS: Record<'card' | 'soft' | 'fab' | 'logo', ViewStyle> = {
  soft: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
    },
    android: { elevation: 1 },
    default: {
      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
    } as ViewStyle,
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: { elevation: 2 },
    default: {
      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
    } as ViewStyle,
  }) as ViewStyle,
  fab: Platform.select({
    ios: {
      shadowColor: '#0D9488',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.32,
      shadowRadius: 12,
    },
    android: { elevation: 6 },
    default: {
      boxShadow: '0 6px 16px rgba(13, 148, 136, 0.32)',
    } as ViewStyle,
  }) as ViewStyle,
  logo: Platform.select({
    ios: {
      shadowColor: '#0D9488',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.24,
      shadowRadius: 18,
    },
    android: { elevation: 6 },
    default: {
      boxShadow: '0 10px 24px rgba(13, 148, 136, 0.24)',
    } as ViewStyle,
  }) as ViewStyle,
};

export const VERDICT_META = {
  avoid: {
    badge: 'AVOID',
    heroTitle: 'AVOID / TOXIC',
    color: COLORS.avoid,
    bg: COLORS.avoidBg,
    softBg: COLORS.avoidSoft,
    border: COLORS.avoidBorder,
    text: COLORS.avoidText,
  },
  caution: {
    badge: 'CAUTION',
    heroTitle: 'USE CAUTION',
    color: COLORS.caution,
    bg: COLORS.cautionBg,
    softBg: COLORS.cautionSoft,
    border: COLORS.cautionBorder,
    text: COLORS.cautionText,
  },
  safe: {
    badge: 'SAFE',
    heroTitle: 'SAFE TO SHARE',
    color: COLORS.safe,
    bg: COLORS.safeBg,
    softBg: COLORS.safeSoft,
    border: COLORS.safeBorder,
    text: COLORS.safeText,
  },
} as const;
