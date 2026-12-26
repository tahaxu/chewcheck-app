import React from 'react';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PetProfile,
  formatWeight,
  getAgeStageLabel,
  getSpeciesEmoji,
  getSpeciesLabel,
} from '../types/chewcheck';
import { COLORS, RADII } from '../theme/theme';

interface EmergencyVetModalProps {
  visible: boolean;
  pet: PetProfile;
  foodName?: string;
  onClose: () => void;
}

const HOTLINES = [
  {
    id: 'aspca',
    title: 'ASPCA Animal Poison Control',
    phoneDisplay: '(888) 426-4435',
    tel: 'tel:18884264435',
    note: '24/7 veterinary toxicology specialists (USA)',
  },
  {
    id: 'pph',
    title: 'Pet Poison Helpline',
    phoneDisplay: '(855) 764-7661',
    tel: 'tel:18557647661',
    note: '24/7 animal poison support (USA & Canada)',
  },
];

export const EmergencyVetModal: React.FC<EmergencyVetModalProps> = ({
  visible,
  pet,
  foodName,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

  const handleOpenLink = async (url: string, fallbackMessage: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Unable to open link', fallbackMessage);
      }
    } catch {
      Alert.alert('Unable to open link', fallbackMessage);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 20) + 10 },
          ]}
          onPress={() => undefined}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.alertIcon}>
                <Ionicons name="warning" size={20} color={COLORS.avoid} />
              </View>
              <Text style={styles.title}>Emergency Vet Info</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close emergency info"
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.petSummaryCard}>
              <Text style={styles.petSummaryLabel}>SHARE WITH YOUR VET</Text>
              <Text style={styles.petSummaryText}>
                {getSpeciesEmoji(pet.species)} {pet.name} •{' '}
                {getSpeciesLabel(pet.species)} •{' '}
                {getAgeStageLabel(pet.ageStage, pet.species)} •{' '}
                {formatWeight(pet.weight, pet.weightUnit)}
              </Text>
              {pet.breed ? (
                <Text style={styles.petSummarySub}>Breed: {pet.breed}</Text>
              ) : null}
              {foodName ? (
                <Text style={styles.petSummarySub}>
                  Suspected item: {foodName}
                </Text>
              ) : null}
            </View>

            <View style={styles.criticalBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.avoidText} />
              <Text style={styles.criticalText}>
                Do <Text style={{ fontWeight: '800' }}>NOT</Text> induce vomiting
                or give home remedies unless specifically directed by a licensed
                veterinarian.
              </Text>
            </View>

            <Text style={styles.sectionLabel}>24/7 POISON HOTLINES</Text>
            {HOTLINES.map((line) => (
              <Pressable
                key={line.id}
                onPress={() =>
                  handleOpenLink(
                    line.tel,
                    `Please call ${line.phoneDisplay} from your phone.`
                  )
                }
                style={({ pressed }) => [
                  styles.hotlineCard,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={styles.phoneBadge}>
                  <Ionicons name="call" size={18} color={COLORS.avoid} />
                </View>
                <View style={styles.hotlineInfo}>
                  <Text style={styles.hotlineTitle}>{line.title}</Text>
                  <Text style={styles.hotlinePhone}>{line.phoneDisplay}</Text>
                  <Text style={styles.hotlineNote}>{line.note}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={COLORS.avoidText}
                />
              </Pressable>
            ))}

            <Pressable
              onPress={() =>
                handleOpenLink(
                  'https://maps.google.com/?q=24+hour+emergency+vet+near+me',
                  'Open your maps app and search for "24 hour emergency vet".'
                )
              }
              style={({ pressed }) => [
                styles.mapBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Ionicons name="location-outline" size={18} color={COLORS.white} />
              <Text style={styles.mapBtnText}>
                Find 24/7 Emergency Vet Nearby
              </Text>
            </Pressable>

            <View style={styles.checklistCard}>
              <Text style={styles.sectionLabel}>WHAT TO TELL THE VET</Text>
              {[
                'What was eaten (bring packaging or ingredient label)',
                'Estimated amount swallowed and exact time ingested',
                `Your pet’s weight (${formatWeight(pet.weight, pet.weightUnit)}) and species`,
                'Any symptoms: vomiting, tremors, lethargy, or drooling',
              ].map((tip) => (
                <View key={tip} style={styles.checkRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.checkText}>{tip}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.disclaimer}>
              For informational purposes only — not veterinary advice. Outside
              North America, contact your nearest licensed veterinary clinic or
              local animal emergency hospital immediately.
            </Text>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '86%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.borderStrong,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.avoidBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petSummaryCard: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 14,
    marginBottom: 12,
  },
  petSummaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  petSummaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  petSummarySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  criticalBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.input,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  criticalText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.avoidText,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  hotlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.card,
    padding: 14,
    marginBottom: 10,
  },
  phoneBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.avoidBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotlineInfo: {
    flex: 1,
  },
  hotlineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  hotlinePhone: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.avoid,
    marginTop: 1,
  },
  hotlineNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dark,
    borderRadius: RADII.button,
    paddingVertical: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  mapBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  checklistCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  checkRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  bullet: {
    fontSize: 14,
    color: COLORS.avoid,
    fontWeight: '700',
  },
  checkText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 6,
  },
});
