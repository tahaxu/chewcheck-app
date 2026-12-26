import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { RootStackParamList } from '../navigation/types';
import { ShieldPawIcon } from '../components/ShieldPawIcon';
import { useApp } from '../context/AppContext';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { restoreProStatus } = useApp();
  const [restoring, setRestoring] = useState(false);

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const result = await restoreProStatus();
      Alert.alert(
        result.restored ? 'Purchases Restored' : 'Restore Purchases',
        result.message
      );
    } finally {
      setRestoring(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glowWrap} pointerEvents="none">
        <Svg width="100%" height="260" viewBox="0 0 400 260">
          <Defs>
            <RadialGradient id="topGlow" cx="50%" cy="15%" r="68%">
              <Stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.65" />
              <Stop offset="100%" stopColor="#F8FAFB" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="260" fill="url(#topGlow)" />
        </Svg>
      </View>

      <View style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.logoTile}>
            <ShieldPawIcon size={40} color={COLORS.white} />
          </View>
          <Text style={styles.title}>ChewCheck</Text>
          <Text style={styles.subtitle}>
            Instant human food safety &amp; pet{'\n'}food label checks tailored
            to your{'\n'}dog or cat.
          </Text>
        </View>

        <View style={styles.features}>
          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, styles.iconMint]}>
              <Text style={styles.featureEmoji}>🥑</Text>
            </View>
            <View style={styles.featureBody}>
              <Text style={styles.featureTitle}>Check Human Foods</Text>
              <Text style={styles.featureDesc}>
                Safe, Caution, or Avoid tailored to species &amp; weight.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, styles.iconAmber]}>
              <Text style={styles.featureEmoji}>🏷️</Text>
            </View>
            <View style={styles.featureBody}>
              <Text style={styles.featureTitle}>Scan Pet Food Labels</Text>
              <Text style={styles.featureDesc}>
                Score ingredients 0–100 and catch hidden allergens.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={() =>
              navigation.navigate('OnboardingPetSpecies', {
                mode: 'onboarding',
              })
            }
            style={({ pressed }) => [
              styles.ctaBtn,
              pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Get Started"
          >
            <Text style={styles.ctaText}>Get Started</Text>
          </Pressable>

          <View style={styles.footerLinks}>
            <Text style={styles.footerMeta}>Takes 15 seconds</Text>
            <Text style={styles.footerDot}>•</Text>
            <Pressable
              onPress={handleRestore}
              disabled={restoring}
              accessibilityRole="button"
              accessibilityLabel="Restore Purchases"
            >
              {restoring ? (
                <ActivityIndicator size="small" color={COLORS.textSecondary} />
              ) : (
                <Text style={styles.restoreLink}>Restore Purchases</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  glowWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 28,
    paddingBottom: 18,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 12,
  },
  logoTile: {
    width: 72,
    height: 72,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    ...SHADOWS.logo,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.8,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  features: {
    gap: 14,
    marginVertical: 20,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADII.card,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMint: {
    backgroundColor: '#ECFDF5',
  },
  iconAmber: {
    backgroundColor: '#FFFBEB',
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureBody: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  footer: {
    gap: 14,
  },
  ctaBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.fab,
  },
  ctaText: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  footerMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  footerDot: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  restoreLink: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
});
