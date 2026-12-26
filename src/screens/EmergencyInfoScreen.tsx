import React from 'react';
import {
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
import {
  EMERGENCY_HOTLINES,
  EMERGENCY_MAPS_URL,
  openExternalUrl,
} from '../constants/legal';
import {
  getLocalizedAgeStageLabel,
  getLocalizedSpeciesLabel,
} from '../i18n/translations';
import { formatWeight, getSpeciesEmoji } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'EmergencyInfo'>;

export const EmergencyInfoScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { activePet } = useApp();
  const { t } = useI18n();
  const { showAlert } = useAppAlert();
  const foodName = route.params?.foodName;

  const urgentSymptoms = [
    t('emergencySymptom1'),
    t('emergencySymptom2'),
    t('emergencySymptom3'),
    t('emergencySymptom4'),
    t('emergencySymptom5'),
  ];

  const handleCall = async (tel: string, phoneDisplay: string) => {
    const opened = await openExternalUrl(tel);
    if (!opened) {
      showAlert({
        title: t('unableToOpenLinkTitle'),
        message: t('dialFallbackBody', { phone: phoneDisplay }),
        tone: 'warning',
      });
    }
  };

  const handleOpenMaps = async () => {
    const opened = await openExternalUrl(EMERGENCY_MAPS_URL);
    if (!opened) {
      showAlert({
        title: t('unableToOpenLinkTitle'),
        message: t('openMapsFallbackBody'),
        tone: 'warning',
      });
    }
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
        <Text style={styles.headerTitle}>{t('emergencyTitle')}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>{t('emergencyHeroTitle')}</Text>
          <Text style={styles.heroBody}>{t('emergencyHeroBody')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('urgentSymptoms')}</Text>
          <View style={styles.symptomList}>
            {urgentSymptoms.map((symptom, idx) => (
              <View key={`${idx}`} style={styles.symptomRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.symptomText}>{symptom}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.amberCard}>
          <Text style={styles.amberText}>
            <Text style={styles.amberBold}>{t('emergencyNoteBold')}</Text>{' '}
            {t('emergencyNoteBody')}
          </Text>
        </View>

        {EMERGENCY_HOTLINES.map((line) => (
          <Pressable
            key={line.id}
            onPress={() => handleCall(line.tel, line.phoneDisplay)}
            style={({ pressed }) => [
              styles.hotlineCard,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.hotlineInfo}>
              <Text style={styles.hotlineTitle}>{line.title}</Text>
              <Text style={styles.hotlineSub}>
                {t('hotline247Us', { phone: line.phoneDisplay })}
              </Text>
              <Text style={styles.hotlineFee}>{t('hotlineFeeNote')}</Text>
            </View>
            <View style={styles.phoneCircle}>
              <Ionicons name="call-outline" size={19} color={COLORS.avoid} />
            </View>
          </Pressable>
        ))}

        <View style={styles.vetMetaCard}>
          <Text style={styles.vetMetaLabel}>{t('activePetSummaryVet')}</Text>
          <Text style={styles.vetMetaValue}>
            {getSpeciesEmoji(activePet.species)} {activePet.name} •{' '}
            {getLocalizedSpeciesLabel(activePet.species, t)} •{' '}
            {getLocalizedAgeStageLabel(activePet.ageStage, activePet.species, t)}{' '}
            • {formatWeight(activePet.weight, activePet.weightUnit)}
          </Text>
          {foodName ? (
            <Text style={styles.vetMetaSub}>{foodName}</Text>
          ) : null}
          <Pressable
            onPress={handleOpenMaps}
            style={({ pressed }) => [
              styles.mapBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons name="location-outline" size={17} color={COLORS.white} />
            <Text style={styles.mapBtnText}>{t('findNearbyVet')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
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
    color: COLORS.avoid,
    letterSpacing: -0.4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 14,
  },
  heroCard: {
    backgroundColor: COLORS.avoid,
    borderRadius: RADII.hero,
    padding: 20,
    gap: 8,
    ...SHADOWS.card,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.3,
  },
  heroBody: {
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.94)',
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 18,
    ...SHADOWS.soft,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
    marginBottom: 12,
  },
  symptomList: {
    gap: 9,
  },
  symptomRow: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 21,
  },
  symptomText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.text,
  },
  amberCard: {
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: RADII.card,
    padding: 15,
  },
  amberText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.amberText,
  },
  amberBold: {
    fontWeight: '800',
    color: COLORS.amberText,
  },
  hotlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.card,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 12,
    ...SHADOWS.soft,
  },
  hotlineInfo: {
    flex: 1,
  },
  hotlineTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 3,
  },
  hotlineSub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  hotlineFee: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  phoneCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.avoidSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vetMetaCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 16,
    gap: 6,
    marginTop: 2,
  },
  vetMetaLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
  },
  vetMetaValue: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  vetMetaSub: {
    fontSize: 13,
    color: COLORS.avoidText,
    fontWeight: '600',
  },
  mapBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.dark,
    borderRadius: RADII.button,
    paddingVertical: 13,
  },
  mapBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
