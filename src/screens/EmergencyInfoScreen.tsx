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
import { useApp } from '../context/AppContext';
import {
  EMERGENCY_HOTLINES,
  openExternalUrl,
} from '../constants/legal';
import {
  formatWeight,
  getAgeStageLabel,
  getSpeciesEmoji,
  getSpeciesLabel,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'EmergencyInfo'>;

const URGENT_SYMPTOMS = [
  'Repeated vomiting or diarrhea',
  'Seizures, muscle tremors, or wobbliness',
  'Trouble breathing or choking',
  'Extreme lethargy or sudden collapse',
  'Pale gums or swollen abdomen',
];

export const EmergencyInfoScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { activePet } = useApp();
  const foodName = route.params?.foodName;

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
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Emergency Info</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Solid Red Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>
            Contact a veterinarian immediately
          </Text>
          <Text style={styles.heroBody}>
            Do not induce vomiting unless specifically instructed by a licensed
            veterinarian or poison control specialist.
          </Text>
        </View>

        {/* Urgent Symptoms Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>URGENT SYMPTOMS</Text>
          <View style={styles.symptomList}>
            {URGENT_SYMPTOMS.map((symptom) => (
              <View key={symptom} style={styles.symptomRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.symptomText}>{symptom}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Amber Fee & Verification Note */}
        <View style={styles.amberCard}>
          <Text style={styles.amberText}>
            <Text style={styles.amberBold}>Important note:</Text> Consultation
            fees may apply for poison control helplines. Verify current phone
            numbers &amp; fees on official sites. Outside the US, contact your
            nearest licensed emergency veterinarian immediately.
          </Text>
        </View>

        {/* Poison Control Hotline Cards */}
        {EMERGENCY_HOTLINES.map((line) => (
          <Pressable
            key={line.id}
            onPress={() =>
              openExternalUrl(
                line.tel,
                `Please dial ${line.phoneDisplay} from your phone.`
              )
            }
            style={({ pressed }) => [
              styles.hotlineCard,
              pressed && { opacity: 0.85 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Call ${line.title} at ${line.phoneDisplay}`}
          >
            <View style={styles.hotlineInfo}>
              <Text style={styles.hotlineTitle}>{line.title}</Text>
              <Text style={styles.hotlineSub}>{line.subtitle}</Text>
            </View>
            <View style={styles.phoneCircle}>
              <Ionicons name="call-outline" size={19} color={COLORS.avoid} />
            </View>
          </Pressable>
        ))}

        {/* Quick Pet Info & Nearby Vet Map Shortcut */}
        <View style={styles.vetMetaCard}>
          <Text style={styles.vetMetaLabel}>ACTIVE PET SUMMARY FOR VET</Text>
          <Text style={styles.vetMetaValue}>
            {getSpeciesEmoji(activePet.species)} {activePet.name} •{' '}
            {getSpeciesLabel(activePet.species)} •{' '}
            {getAgeStageLabel(activePet.ageStage, activePet.species)} •{' '}
            {formatWeight(activePet.weight, activePet.weightUnit)}
          </Text>
          {foodName ? (
            <Text style={styles.vetMetaSub}>Suspected item: {foodName}</Text>
          ) : null}
          <Pressable
            onPress={() =>
              openExternalUrl(
                'https://maps.google.com/?q=24+hour+emergency+vet+near+me',
                'Open your maps app and search for "24 hour emergency vet".'
              )
            }
            style={({ pressed }) => [
              styles.mapBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons name="location-outline" size={17} color={COLORS.white} />
            <Text style={styles.mapBtnText}>Find 24/7 Emergency Vet Nearby</Text>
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
