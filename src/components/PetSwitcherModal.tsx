import React from 'react';
import {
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
  PetSpecies,
  getSpeciesEmoji,
} from '../types/chewcheck';
import { useI18n } from '../context/AppContext';
import {
  getLocalizedAgeStageLabel,
  getLocalizedSpeciesLabel,
} from '../i18n/translations';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

interface PetSwitcherModalProps {
  visible: boolean;
  pets: PetProfile[];
  activePetId: string;
  onClose: () => void;
  onSelectPet: (pet: PetProfile) => void;
  onAddPet: () => void;
  /** Optional quick species toggle when called from a Result screen */
  allowSpeciesPreview?: boolean;
  previewSpecies?: PetSpecies | null;
  onSelectPreviewSpecies?: (species: PetSpecies | null) => void;
}

function formatWeightLocalized(
  weight: number,
  unit: 'lbs' | 'kg',
  unitLabel: string
): string {
  const num = Number.isInteger(weight)
    ? String(weight)
    : weight.toFixed(1).replace(/\.0$/, '');
  return `${num} ${unit === 'lbs' ? unitLabel : 'kg'}`;
}

export const PetSwitcherModal: React.FC<PetSwitcherModalProps> = ({
  visible,
  pets,
  activePetId,
  onClose,
  onSelectPet,
  onAddPet,
  allowSpeciesPreview = false,
  previewSpecies = null,
  onSelectPreviewSpecies,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const activePet = pets.find((p) => p.id === activePetId) ?? pets[0];
  const oppositeSpecies: PetSpecies =
    activePet?.species === 'dog' ? 'cat' : 'dog';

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
            { paddingBottom: Math.max(insets.bottom, 18) + 8 },
          ]}
          onPress={() => undefined}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>
              {allowSpeciesPreview
                ? t('checkForAnotherPet')
                : t('switchActivePet')}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
            >
              <Ionicons name="close" size={19} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.list}
            showsVerticalScrollIndicator={false}
          >
            {pets.map((pet) => {
              const selected = !previewSpecies && pet.id === activePetId;
              return (
                <Pressable
                  key={pet.id}
                  onPress={() => {
                    onSelectPreviewSpecies?.(null);
                    onSelectPet(pet);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.petRow,
                    selected && styles.petRowActive,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <View style={styles.emojiCircle}>
                    <Text style={styles.emoji}>
                      {getSpeciesEmoji(pet.species)}
                    </Text>
                  </View>
                  <View style={styles.petInfo}>
                    <Text style={styles.petName}>{pet.name}</Text>
                    <Text style={styles.petMeta}>
                      {getLocalizedSpeciesLabel(pet.species, t)} •{' '}
                      {getLocalizedAgeStageLabel(pet.ageStage, pet.species, t)}{' '}
                      •{' '}
                      {formatWeightLocalized(
                        pet.weight,
                        pet.weightUnit,
                        t('lbsUnit')
                      )}
                    </Text>
                  </View>
                  {selected ? (
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>{t('active')}</Text>
                    </View>
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={COLORS.textMuted}
                    />
                  )}
                </Pressable>
              );
            })}

            {allowSpeciesPreview && onSelectPreviewSpecies && (
              <View style={styles.previewSection}>
                <Text style={styles.sectionLabel}>
                  {t('quickSpeciesPreview')}
                </Text>
                <Pressable
                  onPress={() => {
                    onSelectPreviewSpecies(oppositeSpecies);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.petRow,
                    previewSpecies === oppositeSpecies && styles.petRowActive,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={[styles.emojiCircle, styles.previewCircle]}>
                    <Text style={styles.emoji}>
                      {getSpeciesEmoji(oppositeSpecies)}
                    </Text>
                  </View>
                  <View style={styles.petInfo}>
                    <Text style={styles.petName}>
                      {t('previewAsSpecies', {
                        species: getLocalizedSpeciesLabel(oppositeSpecies, t),
                      })}
                    </Text>
                    <Text style={styles.petMeta}>
                      {t('previewAsSpeciesDesc')}
                    </Text>
                  </View>
                  {previewSpecies === oppositeSpecies ? (
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>{t('active')}</Text>
                    </View>
                  ) : (
                    <Ionicons
                      name="swap-horizontal"
                      size={18}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>
              </View>
            )}
          </ScrollView>

          <Pressable
            onPress={() => {
              onClose();
              onAddPet();
            }}
            style={({ pressed }) => [
              styles.addBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.addBtnText}>{t('addPet')}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '76%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.border,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  list: {
    marginBottom: 12,
  },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
    gap: 12,
  },
  petRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  emojiCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  previewCircle: {
    backgroundColor: COLORS.primaryPill,
  },
  emoji: {
    fontSize: 22,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  petMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  activePill: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  activePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  previewSection: {
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 8,
    marginTop: 4,
  },
  addBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 16,
  },
  addBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
