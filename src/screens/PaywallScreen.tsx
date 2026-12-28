import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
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
import { useAppAlert } from '../context/AlertContext';
import {
  ANNUAL_PRICE_FALLBACK,
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
  WEEKLY_PRICE_FALLBACK,
  openExternalUrl,
} from '../constants/legal';
import {
  OfferingsLoadResult,
  getOfferingsSafe,
  isLiveRevenueCatAvailable,
  openManageSubscriptionsSafe,
  purchasePackageSafe,
} from '../services/purchasesService';
import { scheduleAnnualTrialReminder } from '../services/trialNotifications';
import { ProPlan } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

export const PaywallScreen: React.FC<Props> = ({ navigation, route }) => {
  const { activePet, isPro, proPlan, activatePro, restoreProStatus } = useApp();
  const { t } = useI18n();
  const { showAlert } = useAppAlert();
  const fromOnboarding = route.params?.fromOnboarding ?? false;

  const liveRC = isLiveRevenueCatAvailable();

  const [selectedPlan, setSelectedPlan] = useState<ProPlan>('yearly');
  const [loadingOfferings, setLoadingOfferings] = useState(liveRC);
  const [annualPkg, setAnnualPkg] = useState<PurchasesPackage | null>(null);
  const [weeklyPkg, setWeeklyPkg] = useState<PurchasesPackage | null>(null);
  const [offeringsError, setOfferingsError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const BENEFITS = [
    { title: t('benefit1Title'), desc: t('benefit1Desc') },
    { title: t('benefit2Title'), desc: t('benefit2Desc') },
    { title: t('benefit3Title'), desc: t('benefit3Desc') },
    { title: t('benefit4Title'), desc: t('benefit4Desc') },
  ];

  const loadOfferings = useCallback(async (): Promise<OfferingsLoadResult | null> => {
    if (!liveRC) return null;
    setLoadingOfferings(true);
    setOfferingsError(null);
    try {
      const res = await getOfferingsSafe();
      setAnnualPkg(res.annualPackage);
      setWeeklyPkg(res.weeklyPackage);
      if (!res.ok || (!res.annualPackage && !res.weeklyPackage)) {
        setOfferingsError(res.error ?? 'missing');
      }
      return res;
    } finally {
      setLoadingOfferings(false);
    }
  }, [liveRC]);

  useEffect(() => {
    if (!liveRC) return;
    let active = true;
    getOfferingsSafe().then((res) => {
      if (!active) return;
      setAnnualPkg(res.annualPackage);
      setWeeklyPkg(res.weeklyPackage);
      if (!res.ok || (!res.annualPackage && !res.weeklyPackage)) {
        setOfferingsError(res.error ?? 'missing');
      } else {
        setOfferingsError(null);
      }
      setLoadingOfferings(false);
    });
    return () => {
      active = false;
    };
  }, [liveRC]);

  const weeklyPrice = weeklyPkg?.product.priceString ?? WEEKLY_PRICE_FALLBACK;
  const yearlyPrice = annualPkg?.product.priceString ?? ANNUAL_PRICE_FALLBACK;
  // Detect free trial from store metadata when annual package is loaded.
  const hasAnnualTrial = annualPkg
    ? annualPkg.product.introPrice?.price === 0
    : !liveRC;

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

  const handleOpenLink = async (url: string) => {
    const opened = await openExternalUrl(url);
    if (!opened) {
      showAlert({
        title: t('unableToOpenLinkTitle'),
        message: t('unableToOpenLinkBody', { target: url }),
        tone: 'warning',
      });
    }
  };

  const handleManageSubscription = async () => {
    const opened = await openManageSubscriptionsSafe();
    if (!opened) {
      showAlert({
        title: t('unableToOpenLinkTitle'),
        message: t('unableToOpenLinkBody', {
          target: 'https://apps.apple.com/account/subscriptions',
        }),
        tone: 'warning',
      });
    }
  };

  const scheduleYearlyReminder = () => {
    const body = activePet.name
      ? t('trialNotifBodyWithPet', { name: activePet.name })
      : t('trialNotifBodyGeneric');
    scheduleAnnualTrialReminder({
      title: t('trialNotifTitle'),
      body,
    }).catch(() => undefined);
  };

  const handlePurchase = async () => {
    if (busy) return;
    if (isPro) {
      await handleManageSubscription();
      return;
    }

    setBusy(true);
    try {
      let targetPkg = selectedPlan === 'yearly' ? annualPkg : weeklyPkg;

      if (liveRC) {
        if (!targetPkg) {
          const reloaded = await loadOfferings();
          targetPkg =
            selectedPlan === 'yearly'
              ? reloaded?.annualPackage ?? null
              : reloaded?.weeklyPackage ?? null;
        }
        if (!targetPkg) {
          showAlert({
            title: t('offeringsUnavailableTitle'),
            message: t('offeringsUnavailableBody'),
            tone: 'warning',
            buttons: [
              { text: t('cancel'), style: 'cancel' },
              {
                text: t('retry'),
                onPress: () => {
                  loadOfferings().catch(() => undefined);
                },
              },
            ],
          });
          return;
        }

        const result = await purchasePackageSafe(targetPkg);
        if (!result.ok) {
          if (!result.cancelled) {
            showAlert({
              title: t('errorTitle'),
              message: result.error || t('purchaseFailedBody'),
              tone: 'danger',
            });
          }
          return;
        }
        if (!result.isPro) {
          showAlert({
            title: t('purchasePendingTitle'),
            message: t('purchasePendingBody'),
            tone: 'info',
          });
          return;
        }

        activatePro(result.plan, false);
        const matchedPkg =
          result.plan === 'yearly'
            ? annualPkg ?? targetPkg
            : weeklyPkg ?? targetPkg;
        const purchasedTrial =
          result.plan === 'yearly' &&
          matchedPkg.product.introPrice?.price === 0;
        const confirmedPrice =
          matchedPkg.product.priceString ||
          (result.plan === 'yearly' ? yearlyPrice : weeklyPrice);
        if (purchasedTrial) {
          scheduleYearlyReminder();
        }
        showAlert({
          title: t('proActiveTitle'),
          message:
            result.plan === 'yearly'
              ? purchasedTrial
                ? t('billingYearly', { price: confirmedPrice })
                : t('billingYearlyNoTrial', { price: confirmedPrice })
              : t('billingWeekly', { price: confirmedPrice }),
          tone: 'success',
          buttons: [{ text: t('ok'), onPress: closePaywall }],
        });
        return;
      }

      // Never allow simulated purchases on production native builds.
      if (!__DEV__ && Platform.OS !== 'web') {
        showAlert({
          title: t('offeringsUnavailableTitle'),
          message: t('offeringsUnavailableBody'),
          tone: 'warning',
        });
        return;
      }

      activatePro(selectedPlan, true);
      if (selectedPlan === 'yearly') {
        scheduleYearlyReminder();
      }
      showAlert({
        title: t('proActiveTitle'),
        message:
          selectedPlan === 'yearly'
            ? t('billingYearly', { price: yearlyPrice })
            : t('billingWeekly', { price: weeklyPrice }),
        tone: 'success',
        buttons: [{ text: t('ok'), onPress: closePaywall }],
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await restoreProStatus();
      const message =
        result.status === 'restored'
          ? t('restoreSuccessBody')
          : result.status === 'not_found'
          ? t('restoreNotFoundBody')
          : result.status === 'dev_already_active'
          ? t('restoreDevActiveBody')
          : result.status === 'dev_not_found'
          ? t('restoreDevNotFoundBody')
          : result.errorDetail || t('restoreErrorBody');

      showAlert({
        title: t('restorePurchases'),
        message,
        tone: result.restored
          ? 'success'
          : result.status === 'error'
          ? 'danger'
          : 'info',
        buttons: result.restored
          ? [{ text: t('ok'), onPress: closePaywall }]
          : undefined,
      });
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
          {isPro
            ? t('proActiveTitle')
            : t('paywallTitle', { name: activePet.name })}
        </Text>
        <Text style={styles.subtitle}>
          {isPro
            ? t('proActiveSub')
            : hasAnnualTrial
            ? t('paywallSubtitle', { price: yearlyPrice })
            : t('paywallSubtitleNoTrial', { price: yearlyPrice })}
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

        {isPro ? (
          <View style={styles.activeProBox}>
            <Ionicons
              name="checkmark-circle"
              size={22}
              color={COLORS.safe}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeProTitle}>{t('proActiveTitle')}</Text>
              <Text style={styles.activeProDesc}>
                {proPlan === 'weekly' ? t('weeklyPlan') : t('yearlyPlan')}
              </Text>
            </View>
          </View>
        ) : (
          <>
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
                {hasAnnualTrial ? (
                  <Text style={styles.planTrialBadge}>
                    {t('freeTrialBadge')}
                  </Text>
                ) : null}
              </Pressable>
            </View>

            {liveRC && !loadingOfferings && offeringsError ? (
              <Pressable
                onPress={() => loadOfferings().catch(() => undefined)}
                style={styles.retryRow}
              >
                <Ionicons
                  name="refresh"
                  size={15}
                  color={COLORS.amberText}
                />
                <Text style={styles.retryText}>
                  {t('offeringsUnavailableTitle')} • {t('retry')}
                </Text>
              </Pressable>
            ) : null}

            <View style={styles.billingBox}>
              <Text style={styles.billingText}>
                {selectedPlan === 'yearly'
                  ? hasAnnualTrial
                    ? t('billingYearly', { price: yearlyPrice })
                    : t('billingYearlyNoTrial', { price: yearlyPrice })
                  : t('billingWeekly', { price: weeklyPrice })}
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={handlePurchase}
          disabled={busy || (liveRC && loadingOfferings && !isPro)}
          style={({ pressed }) => [
            styles.ctaBtn,
            pressed && !busy && { opacity: 0.92 },
            busy || (liveRC && loadingOfferings && !isPro)
              ? { opacity: 0.72 }
              : null,
          ]}
        >
          {busy || (liveRC && loadingOfferings && !isPro) ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.ctaText}>
              {isPro
                ? t('manageSubscription')
                : selectedPlan === 'yearly'
                ? hasAnnualTrial
                  ? t('startFreeTrial')
                  : t('continueYearly', { price: yearlyPrice })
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
            onPress={() => handleOpenLink(TERMS_OF_USE_URL)}
            hitSlop={6}
          >
            <Text style={styles.footerLink}>{t('termsEula')}</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable
            onPress={() => handleOpenLink(PRIVACY_POLICY_URL)}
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
  activeProBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.safeSoft,
    borderWidth: 1,
    borderColor: COLORS.safeBorder,
    borderRadius: RADII.card,
    padding: 16,
    marginTop: 6,
  },
  activeProTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.safeText,
  },
  activeProDesc: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 12,
    alignSelf: 'center',
  },
  retryText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.amberText,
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
