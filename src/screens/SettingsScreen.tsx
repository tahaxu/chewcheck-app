import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useApp, useI18n } from '../context/AppContext';
import { useAppAlert } from '../context/AlertContext';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { HowScoringModal } from '../components/HowScoringModal';
import { SafetyDisclaimerModal } from '../components/SafetyDisclaimerModal';
import {
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
  openExternalUrl,
} from '../constants/legal';
import { openManageSubscriptionsSafe } from '../services/purchasesService';
import { WeightUnit } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const {
    isPro,
    proPlan,
    defaultWeightUnit,
    defaultScanMode,
    setDefaultWeightUnit,
    setDefaultScanMode,
    restoreProStatus,
    clearHistory,
    resetOnboarding,
  } = useApp();
  const { language, setLanguage, langMeta, t } = useI18n();
  const { showAlert } = useAppAlert();

  const [scoringVisible, setScoringVisible] = useState(false);
  const [disclaimerVisible, setDisclaimerVisible] = useState(false);
  const [scanModeModalVisible, setScanModeModalVisible] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);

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

  const handleRestore = async () => {
    const res = await restoreProStatus();
    const message =
      res.status === 'restored'
        ? t('restoreSuccessBody')
        : res.status === 'not_found'
        ? t('restoreNotFoundBody')
        : res.status === 'dev_already_active'
        ? t('restoreDevActiveBody')
        : res.status === 'dev_not_found'
        ? t('restoreDevNotFoundBody')
        : res.errorDetail || t('restoreErrorBody');
    showAlert({
      title: t('restorePurchases'),
      message,
      tone: res.restored
        ? 'success'
        : res.status === 'error'
        ? 'danger'
        : 'info',
    });
  };

  const handleClearHistory = () => {
    showAlert({
      title: t('clearHistoryTitle'),
      message: t('clearHistoryBody'),
      tone: 'danger',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('clear'),
          style: 'destructive',
          onPress: () => clearHistory(),
        },
      ],
    });
  };

  const handleResetAll = () => {
    showAlert({
      title: t('resetConfirmTitle'),
      message: t('resetConfirmBody'),
      tone: 'danger',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('resetAndReplay'),
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Welcome' }],
            });
          },
        },
      ],
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('settingsTitle')}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Solid Teal Upgrade Card */}
        <Pressable
          onPress={() => navigation.navigate('Paywall')}
          style={({ pressed }) => [
            styles.proCard,
            pressed && { opacity: 0.92 },
          ]}
        >
          <View style={styles.proInfo}>
            <Text style={styles.proTitle}>
              {isPro
                ? `${t('proActiveTitle')} (${
                    proPlan === 'weekly' ? t('weeklyPlan') : t('yearlyPlan')
                  })`
                : t('upgradeToPro')}
            </Text>
            <Text style={styles.proSub}>
              {isPro ? t('proActiveSub') : t('upgradeToProSub')}
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </Pressable>

        {/* Group 1: Preferences & Safety */}
        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={styles.rowTitle}>{t('weightUnit')}</Text>
            <View style={styles.unitToggle}>
              {(['lbs', 'kg'] as WeightUnit[]).map((u) => {
                const active = defaultWeightUnit === u;
                return (
                  <Pressable
                    key={u}
                    onPress={() => setDefaultWeightUnit(u)}
                    style={[styles.unitBtn, active && styles.unitBtnActive]}
                  >
                    <Text
                      style={[
                        styles.unitText,
                        active && styles.unitTextActive,
                      ]}
                    >
                      {u === 'lbs' ? t('lbsUnit') : t('kgUnit')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={() => setLangModalVisible(true)}
            style={styles.row}
          >
            <Text style={styles.rowTitle}>{t('languageLabel')}</Text>
            <View style={styles.dropdownVal}>
              <Text style={styles.dropdownValText}>
                {langMeta.flag} {langMeta.nativeName}
              </Text>
              <Ionicons
                name="chevron-down"
                size={15}
                color={COLORS.primaryDark}
              />
            </View>
          </Pressable>

          <Pressable
            onPress={() => setScanModeModalVisible(true)}
            style={styles.row}
          >
            <Text style={styles.rowTitle}>{t('defaultScanMode')}</Text>
            <View style={styles.dropdownVal}>
              <Text style={styles.dropdownValText}>
                {defaultScanMode === 'label'
                  ? t('scanIngredientLabel')
                  : t('scanHumanFood')}
              </Text>
              <Ionicons
                name="chevron-down"
                size={15}
                color={COLORS.primaryDark}
              />
            </View>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('EmergencyInfo')}
            style={styles.row}
          >
            <Text style={styles.rowTitleDanger}>{t('emergencyInfoFree')}</Text>
            <Ionicons name="arrow-forward" size={17} color={COLORS.avoid} />
          </Pressable>

          <Pressable
            onPress={() => setScoringVisible(true)}
            style={[styles.row, styles.rowLast]}
          >
            <Text style={styles.rowTitle}>{t('howScoringWorks')}</Text>
            <Ionicons name="arrow-forward" size={17} color={COLORS.text} />
          </Pressable>
        </View>

        {/* Group 2: Purchases & Data */}
        <View style={styles.group}>
          {isPro && (
            <Pressable onPress={handleManageSubscription} style={styles.row}>
              <Text style={styles.rowTitle}>{t('manageSubscription')}</Text>
              <Ionicons
                name="open-outline"
                size={16}
                color={COLORS.textMuted}
              />
            </Pressable>
          )}

          <Pressable onPress={handleRestore} style={styles.row}>
            <Text style={styles.rowTitle}>{t('restorePurchases')}</Text>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable onPress={handleClearHistory} style={styles.row}>
            <Text style={styles.rowTitle}>{t('clearScanHistory')}</Text>
          </Pressable>

          <Pressable
            onPress={handleResetAll}
            style={[styles.row, styles.rowLast]}
          >
            <Text style={styles.rowTitleDanger}>{t('resetAllLocalData')}</Text>
          </Pressable>
        </View>

        {/* Group 3: Legal & Version */}
        <View style={styles.group}>
          <Pressable
            onPress={() => setDisclaimerVisible(true)}
            style={styles.row}
          >
            <Text style={styles.rowTitleMuted}>
              {t('safetyDisclaimerTitle')}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => handleOpenLink(PRIVACY_POLICY_URL)}
            style={styles.row}
          >
            <Text style={styles.rowTitleMuted}>{t('privacyPolicy')}</Text>
            <Ionicons
              name="open-outline"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => handleOpenLink(TERMS_OF_USE_URL)}
            style={styles.row}
          >
            <Text style={styles.rowTitleMuted}>{t('termsOfUse')}</Text>
            <Ionicons
              name="open-outline"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <View style={[styles.row, styles.rowLast]}>
            <Text style={styles.versionLabel}>{t('appVersion')}</Text>
            <Text style={styles.versionValue}>ChewCheck v1.0.0</Text>
          </View>
        </View>

        <Text style={styles.safetyFooter}>{t('generalDisclaimer')}</Text>
      </ScrollView>

      {/* Default Scan Mode Modal */}
      <Modal
        visible={scanModeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setScanModeModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setScanModeModalVisible(false)}
        >
          <Pressable style={styles.pickerSheet} onPress={() => undefined}>
            <Text style={styles.pickerTitle}>{t('defaultScanMode')}</Text>
            {(
              [
                {
                  key: 'human',
                  title: t('scanHumanFood'),
                  desc: t('photoOrQuickCheck'),
                },
                {
                  key: 'label',
                  title: t('scanIngredientLabel'),
                  desc: t('scoreAndAllergenAlert'),
                },
              ] as const
            ).map((opt) => {
              const active = defaultScanMode === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => {
                    setDefaultScanMode(opt.key);
                    setScanModeModalVisible(false);
                  }}
                  style={[styles.pickerRow, active && styles.pickerRowActive]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.pickerOptTitle,
                        active && { color: COLORS.primaryDark },
                      ]}
                    >
                      {opt.title}
                    </Text>
                    <Text style={styles.pickerOptDesc}>{opt.desc}</Text>
                  </View>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Language Picker Modal (Tier 1 Countries + Turkish) */}
      <Modal
        visible={langModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setLangModalVisible(false)}
        >
          <Pressable style={styles.langSheet} onPress={() => undefined}>
            <View style={styles.handle} />
            <View style={styles.langHeader}>
              <Text style={styles.pickerTitle}>{t('selectLanguage')}</Text>
              <Pressable
                onPress={() => setLangModalVisible(false)}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel={t('close')}
              >
                <Ionicons name="close" size={19} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {SUPPORTED_LANGUAGES.map((lang) => {
                const selected = lang.code === language;
                return (
                  <Pressable
                    key={lang.code}
                    onPress={() => {
                      setLanguage(lang.code);
                      setLangModalVisible(false);
                    }}
                    style={[
                      styles.langRow,
                      selected && styles.pickerRowActive,
                    ]}
                  >
                    <Text style={styles.langFlag}>{lang.flag}</Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.pickerOptTitle,
                          selected && { color: COLORS.primaryDark },
                        ]}
                      >
                        {lang.nativeName}
                      </Text>
                      <Text style={styles.pickerOptDesc}>
                        {lang.englishName}
                      </Text>
                    </View>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={COLORS.primary}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <HowScoringModal
        visible={scoringVisible}
        onClose={() => setScoringVisible(false)}
      />

      <SafetyDisclaimerModal
        visible={disclaimerVisible}
        onClose={() => setDisclaimerVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 16,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.hero,
    paddingHorizontal: 20,
    paddingVertical: 19,
    gap: 12,
    ...SHADOWS.fab,
  },
  proInfo: { flex: 1 },
  proTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 3,
  },
  proSub: { fontSize: 13.5, color: 'rgba(255,255,255,0.88)' },
  group: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceMuted,
    gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { flex: 1, fontSize: 15.5, fontWeight: '700', color: COLORS.text },
  rowTitleDanger: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.avoid,
  },
  rowTitleMuted: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  unitBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 7 },
  unitBtnActive: { backgroundColor: COLORS.white, ...SHADOWS.soft },
  unitText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  unitTextActive: { color: COLORS.text, fontWeight: '700' },
  dropdownVal: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dropdownValText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  versionLabel: { fontSize: 14.5, color: COLORS.textMuted, fontWeight: '500' },
  versionValue: { fontSize: 14.5, color: COLORS.textMuted, fontWeight: '500' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  langSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '78%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.borderStrong,
    marginBottom: 12,
  },
  langHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 8,
  },
  langFlag: { fontSize: 22 },
  pickerSheet: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.hero,
    padding: 20,
    gap: 10,
  },
  pickerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    padding: 14,
  },
  pickerRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  pickerOptTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  pickerOptDesc: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  safetyFooter: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: 10,
    marginTop: 2,
  },
});
