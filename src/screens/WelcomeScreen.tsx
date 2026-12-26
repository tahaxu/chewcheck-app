import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { RootStackParamList } from '../navigation/types';
import { ShieldPawIcon } from '../components/ShieldPawIcon';
import { useApp, useI18n } from '../context/AppContext';
import { useAppAlert } from '../context/AlertContext';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { restoreProStatus } = useApp();
  const { language, setLanguage, langMeta, t } = useI18n();
  const { showAlert } = useAppAlert();
  const [restoring, setRestoring] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);

  const handleRestore = async () => {
    setRestoring(true);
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
      });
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

      <View style={styles.topRow}>
        <Pressable
          onPress={() => setLangModalVisible(true)}
          style={({ pressed }) => [
            styles.langPill,
            pressed && { opacity: 0.8 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('selectLanguage')}
        >
          <Text style={styles.langPillFlag}>{langMeta.flag}</Text>
          <Text style={styles.langPillText}>{langMeta.code.toUpperCase()}</Text>
          <Ionicons
            name="chevron-down"
            size={13}
            color={COLORS.textSecondary}
          />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.logoTile}>
            <ShieldPawIcon size={40} color={COLORS.white} />
          </View>
          <Text style={styles.title}>ChewCheck</Text>
          <Text style={styles.subtitle}>{t('welcomeSubtitle')}</Text>
        </View>

        <View style={styles.features}>
          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, styles.iconMint]}>
              <Text style={styles.featureEmoji}>🥑</Text>
            </View>
            <View style={styles.featureBody}>
              <Text style={styles.featureTitle}>{t('welcomeFeat1Title')}</Text>
              <Text style={styles.featureDesc}>{t('welcomeFeat1Desc')}</Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIcon, styles.iconAmber]}>
              <Text style={styles.featureEmoji}>🏷️</Text>
            </View>
            <View style={styles.featureBody}>
              <Text style={styles.featureTitle}>{t('welcomeFeat2Title')}</Text>
              <Text style={styles.featureDesc}>{t('welcomeFeat2Desc')}</Text>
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
          >
            <Text style={styles.ctaText}>{t('getStarted')}</Text>
          </Pressable>

          <View style={styles.footerLinks}>
            <Text style={styles.footerMeta}>{t('takes15Seconds')}</Text>
            <Text style={styles.footerDot}>•</Text>
            <Pressable onPress={handleRestore} disabled={restoring}>
              {restoring ? (
                <ActivityIndicator size="small" color={COLORS.textSecondary} />
              ) : (
                <Text style={styles.restoreLink}>{t('restorePurchases')}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>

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
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    ...SHADOWS.soft,
  },
  langPillFlag: {
    fontSize: 15,
  },
  langPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 18,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 8,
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
  pickerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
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
  pickerRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  langFlag: { fontSize: 22 },
  pickerOptTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  pickerOptDesc: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
});
