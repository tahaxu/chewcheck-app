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
  formatWeight,
  getAgeStageLabel,
  getSpeciesEmoji,
  getSpeciesLabel,
} from '../types/chewcheck';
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
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
          onPress={() => undefined}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>
              {allowSpeciesPreview ? 'Check for Another Pet' : 'Switch Pet'}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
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
                    pressed && { opacity: 0.85 },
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
                      {getSpeciesLabel(pet.species)} •{' '}
                      {getAgeStageLabel(pet.ageStage, pet.species)} •{' '}
                      {formatWeight(pet.weight, pet.weightUnit)}
                    </Text>
                  </View>
                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={COLORS.primary}
                    />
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
                <Text style={styles.sectionLabel}>QUICK SPECIES PREVIEW</Text>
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
                      Preview as a {getSpeciesLabel(oppositeSpecies)}
                    </Text>
                    <Text style={styles.petMeta}>
                      Compare safety rules without changing your saved pet
                    </Text>
                  </View>
                  {previewSpecies === oppositeSpecies ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={COLORS.primary}
                    />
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
            <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add Another Pet</Text>
          </Pressable>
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
    maxHeight: '78%',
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
    marginBottom: 14,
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
    marginBottom: 14,
  },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 13,
    marginBottom: 10,
    gap: 12,
  },
  petRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  emojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
