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
import { useApp, useI18n } from '../context/AppContext';
import {
  ANNUAL_PRICE_FALLBACK,
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
  WEEKLY_PRICE_FALLBACK,
  openExternalUrl,
} from '../constants/legal';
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

export const PaywallScreen: React.FC<Props> = ({ navigation, route }) => {
  const { activePet, activatePro, restoreProStatus } = useApp();
  const { t } = useI18n();
  const fromOnboarding = route.params?.fromOnboarding ?? false;

  const [selectedPlan, setSelectedPlan] = useState<ProPlan>('yearly');
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [busy, setBusy] = useState(false);

  const liveRC = isLiveRevenueCatAvailable();

  const BENEFITS = [
    { title: t('benefit1Title'), desc: t('benefit1Desc') },
    { title: t('benefit2Title'), desc: t('benefit2Desc') },
    { title: t('benefit3Title'), desc: t('benefit3Desc') },
    { title: t('benefit4Title'), desc: t('benefit4Desc') },
  ];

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

  const weeklyPrice = weeklyPkg?.product.priceString ?? WEEKLY_PRICE_FALLBACK;
  const yearlyPrice = yearlyPkg?.product.priceString ?? ANNUAL_PRICE_FALLBACK;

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
            Alert.alert(t('errorTitle'), result.error);
          }
          return;
        }
        if (result.isPro) {
          activatePro(result.plan, false);
          if (result.plan === 'yearly') {
            scheduleAnnualTrialReminder(activePet.name).catch(() => undefined);
          }
          Alert.alert(
            t('proActiveTitle'),
            result.plan === 'yearly'
              ? t('billingYearly', { price: yearlyPrice })
              : t('billingWeekly', { price: weeklyPrice }),
            [{ text: t('ok'), onPress: closePaywall }]
          );
        }
        return;
      }

      activatePro(selectedPlan, true);
      if (selectedPlan === 'yearly') {
        scheduleAnnualTrialReminder(activePet.name).catch(() => undefined);
      }
      Alert.alert(
        t('proActiveTitle'),
        selectedPlan === 'yearly'
          ? t('billingYearly', { price: yearlyPrice })
          : t('billingWeekly', { price: weeklyPrice }),
        [{ text: t('ok'), onPress: closePaywall }]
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
        t('restorePurchases'),
        result.message,
        result.restored ? [{ text: t('ok'), onPress: closePaywall }] : undefined
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glowWrap} pointerEvents="none">
        <Svg width="100%" height="230" viewBox="0 0 400 230">
          <Defs>
            <RadialGradient id="pwGlow" cx="50%" cy="12%" r="65%">
              <Stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.65" />
              <Stop offset="100%" stopColor="#F8FAFB" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="230" fill="url(#pwGlow)" />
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
          accessibilityLabel={t('close')}
        >
          <Ionicons name="close" size={20} color={COLORS.textSecondary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>{t('proBadge')}</Text>
        </View>

        <Text style={styles.title}>
          {t('paywallTitle', { name: activePet.name })}
        </Text>
        <Text style={styles.subtitle}>
          {t('paywallSubtitle', { price: yearlyPrice })}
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
          >
            <Text style={styles.planName}>{t('weeklyPlan')}</Text>
            <Text style={styles.planPriceWeekly}>{weeklyPrice}</Text>
            <Text style={styles.planSub}>{t('perWeek')}</Text>
          </Pressable>

          <Pressable
            onPress={() => setSelectedPlan('yearly')}
            style={[
              styles.planCardYearly,
              selectedPlan === 'yearly' && styles.planCardActive,
            ]}
          >
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>{t('bestValue')}</Text>
            </View>
            <Text
              style={[
                styles.planName,
                selectedPlan === 'yearly' && { color: COLORS.primaryDark },
              ]}
            >
              {t('yearlyPlan')}
            </Text>
            <Text style={styles.planPriceYearly}>{yearlyPrice}</Text>
            <Text style={styles.planUnitYearly}>{t('perYear')}</Text>
            <Text style={styles.planTrialBadge}>{t('freeTrialBadge')}</Text>
          </Pressable>
        </View>

        <View style={styles.billingBox}>
          <Text style={styles.billingText}>
            {selectedPlan === 'yearly'
              ? t('billingYearly', { price: yearlyPrice })
              : t('billingWeekly', { price: weeklyPrice })}
          </Text>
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
        >
          {busy ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.ctaText}>
              {selectedPlan === 'yearly'
                ? t('startFreeTrial')
                : t('continueWeekly', { price: weeklyPrice })}
            </Text>
          )}
        </Pressable>

        <View style={styles.linksRow}>
          <Pressable onPress={handleRestore} hitSlop={6}>
            <Text style={styles.footerLink}>{t('restorePurchases')}</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable
            onPress={() =>
              openExternalUrl(TERMS_OF_USE_URL, `Visit ${TERMS_OF_USE_URL}`)
            }
            hitSlop={6}
          >
            <Text style={styles.footerLink}>{t('termsEula')}</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable
            onPress={() =>
              openExternalUrl(PRIVACY_POLICY_URL, `Visit ${PRIVACY_POLICY_URL}`)
            }
            hitSlop={6}
          >
            <Text style={styles.footerLink}>{t('privacyPolicy')}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  glowWrap: { position: 'absolute', top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 6,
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
    paddingTop: 4,
    paddingBottom: 12,
  },
  badgePill: {
    alignSelf: 'center',
    backgroundColor: COLORS.primaryPill,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 18,
  },
  benefits: { gap: 9, marginBottom: 20 },
  benefitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADII.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitBody: { flex: 1 },
  benefitTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  benefitDesc: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 1 },
  plansRow: { flexDirection: 'row', gap: 12, marginTop: 4, alignItems: 'stretch' },
  planCard: {
    flex: 0.9,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.soft,
  },
  planCardYearly: {
    flex: 1.15,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.card,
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
    fontSize: 10,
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
  planPriceWeekly: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  planPriceYearly: {
    fontSize: 29,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.7,
    lineHeight: 33,
  },
  planUnitYearly: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 5,
  },
  planSub: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },
  planTrialBadge: {
    fontSize: 11.5,
    color: COLORS.primaryDark,
    fontWeight: '800',
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  billingBox: { marginTop: 14, paddingHorizontal: 6 },
  billingText: {
    fontSize: 11.5,
    lineHeight: 16.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  footer: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 14, gap: 11 },
  ctaBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.fab,
  },
  ctaText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  footerLink: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  dot: { fontSize: 12, color: COLORS.textMuted },
});
