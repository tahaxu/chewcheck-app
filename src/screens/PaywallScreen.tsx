import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { PurchasesPackage } from 'react-native-purchases';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { LegalDocType, LegalModal } from '../components/LegalModal';
import {
  getOfferingsSafe,
  isLiveRevenueCatAvailable,
  packageToProPlan,
  purchasePackageSafe,
} from '../services/purchasesService';
import { scheduleAnnualTrialReminder } from '../services/trialNotifications';
import { ProPlan } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

const BENEFITS = [
  {
    title: 'Unlimited food checks',
    desc: 'Instant human food safety answers',
  },
  {
    title: 'Label allergen alerts',
    desc: 'Scan & score pet food ingredients 0–100',
  },
  {
    title: 'Multi-pet profiles',
    desc: 'Track dogs & cats with custom allergies',
  },
  {
    title: 'Offline danger library',
    desc: 'Works without Wi-Fi or account login',
  },
];

export const PaywallScreen: React.FC<Props> = ({ navigation, route }) => {
  const { activePet, activatePro, restoreProStatus } = useApp();
  const fromOnboarding = route.params?.fromOnboarding ?? false;

  const [selectedPlan, setSelectedPlan] = useState<ProPlan>('yearly');
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [busy, setBusy] = useState(false);
  const [legalVisible, setLegalVisible] = useState(false);
  const [legalType, setLegalType] = useState<LegalDocType>('terms');

  const liveRC = isLiveRevenueCatAvailable();

  useEffect(() => {
    if (!liveRC) return;
    let active = true;
    getOfferingsSafe().then(({ packages: loaded }) => {
      if (active) setPackages(loaded);
    });
    return () => {
      active = false;
    };
  }, [liveRC]);

  const weeklyPkg = packages.find((p) => packageToProPlan(p) === 'weekly');
  const yearlyPkg = packages.find((p) => packageToProPlan(p) === 'yearly');

  const weeklyPrice = weeklyPkg?.product.priceString ?? '$4.99';
  const yearlyPrice = yearlyPkg?.product.priceString ?? '$34.99';

  const closePaywall = () => {
    if (fromOnboarding) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs', params: { screen: 'Home' } }],
      });
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs', params: { screen: 'Home' } }],
      });
    }
  };

  const handlePurchase = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const targetPkg = selectedPlan === 'yearly' ? yearlyPkg : weeklyPkg;

      if (liveRC && targetPkg) {
        const result = await purchasePackageSafe(targetPkg);
        if (!result.ok) {
          if (!result.cancelled) {
            Alert.alert('Purchase Unsuccessful', result.error);
          }
          return;
        }
        if (result.isPro) {
          activatePro(result.plan, false);
          if (result.plan === 'yearly') {
            scheduleAnnualTrialReminder(activePet.name).catch(() => undefined);
          }
          Alert.alert(
            'Welcome to ChewCheck Pro',
            `Your ${result.plan === 'yearly' ? '3-day free trial' : 'weekly plan'} is now active.`,
            [{ text: 'Continue', onPress: closePaywall }]
          );
        }
        return;
      }

      // Simulated test mode when no live RevenueCat SDK key is provided.
      activatePro(selectedPlan, true);
      if (selectedPlan === 'yearly') {
        scheduleAnnualTrialReminder(activePet.name).catch(() => undefined);
      }
      Alert.alert(
        'Test Plan Activated',
        selectedPlan === 'yearly'
          ? 'Simulated ChewCheck Pro (Yearly • 3-day free trial) is active. A Day 2 reminder notification will be scheduled if notifications are permitted.'
          : 'Simulated ChewCheck Pro (Weekly) is now active.',
        [{ text: 'Continue', onPress: closePaywall }]
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await restoreProStatus();
      Alert.alert(
        result.restored ? 'Purchases Restored' : 'Restore Purchases',
        result.message,
        result.restored ? [{ text: 'Continue', onPress: closePaywall }] : undefined
      );
    } finally {
      setBusy(false);
    }
  };

  const openLegal = (type: LegalDocType) => {
    setLegalType(type);
    setLegalVisible(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glowWrap} pointerEvents="none">
        <Svg width="100%" height="240" viewBox="0 0 400 240">
          <Defs>
            <RadialGradient id="pwGlow" cx="50%" cy="12%" r="65%">
              <Stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.65" />
              <Stop offset="100%" stopColor="#F8FAFB" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="240" fill="url(#pwGlow)" />
        </Svg>
      </View>

      <View style={styles.topRow}>
        <View style={{ width: 36 }} />
        <Pressable
          onPress={closePaywall}
          style={({ pressed }) => [
            styles.closeBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Close paywall"
        >
          <Ionicons name="close" size={20} color={COLORS.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>✨ CHEWCHECK PRO</Text>
        </View>

        <Text style={styles.title}>
          Keep {activePet.name} safe at every meal
        </Text>
        <Text style={styles.subtitle}>
          {liveRC && packages.length > 0
            ? 'Auto-renewing subscription • Cancel anytime'
            : 'Simulated RevenueCat paywall • Test pricing tiers'}
        </Text>

        <View style={styles.benefits}>
          {BENEFITS.map((item) => (
            <View key={item.title} style={styles.benefitCard}>
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={16} color={COLORS.white} />
              </View>
              <View style={styles.benefitBody}>
                <Text style={styles.benefitTitle}>{item.title}</Text>
                <Text style={styles.benefitDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.plansRow}>
          <Pressable
            onPress={() => setSelectedPlan('weekly')}
            style={[
              styles.planCard,
              selectedPlan === 'weekly' && styles.planCardActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedPlan === 'weekly' }}
          >
            <Text style={styles.planName}>Weekly</Text>
            <Text style={styles.planPrice}>{weeklyPrice}</Text>
            <Text style={styles.planSub}>per week</Text>
          </Pressable>

          <Pressable
            onPress={() => setSelectedPlan('yearly')}
            style={[
              styles.planCard,
              selectedPlan === 'yearly' && styles.planCardActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedPlan === 'yearly' }}
          >
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>BEST VALUE</Text>
            </View>
            <Text
              style={[
                styles.planName,
                selectedPlan === 'yearly' && { color: COLORS.primaryDark },
              ]}
            >
              Yearly
            </Text>
            <Text style={styles.planPrice}>{yearlyPrice}</Text>
            <Text style={styles.planSubTeal}>3-day free trial</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={handlePurchase}
          disabled={busy}
          style={({ pressed }) => [
            styles.ctaBtn,
            pressed && !busy && { opacity: 0.92 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Start Free Trial or Continue"
        >
          {busy ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.ctaText}>Start Free Trial / Continue</Text>
          )}
        </Pressable>

        <View style={styles.linksRow}>
          <Pressable onPress={handleRestore}>
            <Text style={styles.footerLink}>Restore Purchases</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable onPress={() => openLegal('terms')}>
            <Text style={styles.footerLink}>Terms</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable onPress={() => openLegal('privacy')}>
            <Text style={styles.footerLink}>Privacy</Text>
          </Pressable>
        </View>
      </View>

      <LegalModal
        visible={legalVisible}
        type={legalType}
        onClose={() => setLegalVisible(false)}
      />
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 16,
  },
  badgePill: {
    alignSelf: 'center',
    backgroundColor: COLORS.primaryPill,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 22,
  },
  benefits: {
    gap: 10,
    marginBottom: 24,
  },
  benefitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADII.card,
    paddingHorizontal: 15,
    paddingVertical: 14,
    gap: 13,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitBody: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  benefitDesc: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  plansRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  planCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingVertical: 18,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.soft,
  },
  planCardActive: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  bestValueBadge: {
    position: 'absolute',
    top: -11,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 3,
  },
  bestValueText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 3,
  },
  planSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  planSubTeal: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 12,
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
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  footerLink: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  dot: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
});
