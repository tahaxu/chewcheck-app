import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AgeStage,
  PetProfile,
  PetSpecies,
  WeightUnit,
  convertWeight,
} from '../types/chewcheck';
import { useI18n } from '../context/AppContext';
import {
  getLocalizedAgeStageLabel,
  getLocalizedAllergyLabel,
} from '../i18n/translations';
import { COLORS, RADII } from '../theme/theme';

interface PetProfileModalProps {
  visible: boolean;
  mode: 'add' | 'edit';
  initialPet?: PetProfile;
  defaultWeightUnit: WeightUnit;
  onClose: () => void;
  onSave: (data: {
    species: PetSpecies;
    name: string;
    weight: number;
    weightUnit: WeightUnit;
    ageStage: AgeStage;
    allergies: string[];
    breed?: string;
    tags: PetProfile['tags'];
  }) => void;
}

const AGE_STAGES: AgeStage[] = ['puppy_kitten', 'adult', 'senior'];

export const PetProfileModal: React.FC<PetProfileModalProps> = ({
  visible,
  mode,
  initialPet,
  defaultWeightUnit,
  onClose,
  onSave,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [name, setName] = useState('');
  const [weightText, setWeightText] = useState('25');
  const [unit, setUnit] = useState<WeightUnit>(defaultWeightUnit);
  const [ageStage, setAgeStage] = useState<AgeStage>('adult');
  const [allergiesText, setAllergiesText] = useState('');
  const [agePickerOpen, setAgePickerOpen] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const syncKey = visible
    ? `${mode}:${initialPet?.id ?? 'new'}:${defaultWeightUnit}`
    : 'closed';
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    setInlineError(null);
    if (!visible) {
      setAgePickerOpen(false);
    } else if (mode === 'edit' && initialPet) {
      setSpecies(initialPet.species);
      setName(initialPet.name);
      setWeightText(String(initialPet.weight));
      setUnit(initialPet.weightUnit);
      setAgeStage(initialPet.ageStage);
      const filtered = initialPet.allergies
        .filter((a) => a.toLowerCase() !== 'none / not sure')
        .map((a) => getLocalizedAllergyLabel(a, t));
      setAllergiesText(filtered.join(', '));
    } else {
      setSpecies('dog');
      setName('');
      setUnit(defaultWeightUnit);
      setWeightText(defaultWeightUnit === 'kg' ? '11' : '25');
      setAgeStage('adult');
      setAllergiesText('');
    }
  }

  const handleToggleUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === unit) return;
    const numeric = parseFloat(weightText.replace(',', '.'));
    if (Number.isFinite(numeric) && numeric > 0) {
      const converted = convertWeight(numeric, unit, nextUnit);
      setWeightText(String(converted));
    }
    setUnit(nextUnit);
  };

  const mapBackToCanonicalAllergy = (entry: string): string => {
    const low = entry.trim().toLowerCase();
    const canonicalPairs: [string, string][] = [
      ['Chicken', t('allergyChicken')],
      ['Beef', t('allergyBeef')],
      ['Grain / Wheat', t('allergyGrainWheat')],
      ['Dairy', t('allergyDairy')],
      ['Fish', t('allergyFish')],
      ['Soy', t('allergySoy')],
      ['Corn', t('allergyCorn')],
    ];
    for (const [canonical, localized] of canonicalPairs) {
      if (low === canonical.toLowerCase() || low === localized.toLowerCase()) {
        return canonical;
      }
    }
    return entry.trim();
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setInlineError(t('petNameRequiredBody'));
      return;
    }
    const parsedWeight = parseFloat(weightText.replace(',', '.'));
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 400) {
      setInlineError(
        t('onboardingInvalidWeightBody', {
          name: trimmedName,
          unit: unit === 'lbs' ? t('lbsUnit') : t('kgUnit'),
        })
      );
      return;
    }

    const rawAllergies = allergiesText
      .split(',')
      .map((s) => mapBackToCanonicalAllergy(s))
      .filter((s) => s.length > 0 && s.toLowerCase() !== 'none / not sure');

    const deduped: string[] = [];
    for (const a of rawAllergies) {
      if (!deduped.some((existing) => existing.toLowerCase() === a.toLowerCase())) {
        deduped.push(a);
      }
    }

    const speciesChanged = initialPet && initialPet.species !== species;
    setInlineError(null);
    onSave({
      species,
      name: trimmedName,
      weight: Math.round(parsedWeight * 10) / 10,
      weightUnit: unit,
      ageStage,
      allergies: deduped.length > 0 ? deduped : ['None / Not Sure'],
      breed: speciesChanged ? undefined : initialPet?.breed,
      tags: initialPet?.tags ?? [],
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdropTap} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 20) + 10 },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'edit' ? t('editPetProfile') : t('addPetProfile')}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {inlineError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.avoid} />
              <Text style={styles.errorText}>{inlineError}</Text>
            </View>
          ) : null}

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Species Row */}
            <View style={styles.speciesRow}>
              {(
                [
                  { key: 'dog', label: t('dog'), emoji: '🐶' },
                  { key: 'cat', label: t('cat'), emoji: '🐱' },
                ] as const
              ).map((opt) => {
                const active = species === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setSpecies(opt.key)}
                    style={[
                      styles.speciesBtn,
                      active && styles.speciesBtnActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={styles.speciesEmoji}>{opt.emoji}</Text>
                    <Text
                      style={[
                        styles.speciesLabel,
                        active && styles.speciesLabelActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Pet Name */}
            <Text style={styles.label}>{t('petNameLabel')}</Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (inlineError) setInlineError(null);
              }}
              placeholder={t('onboardingPetNamePlaceholder')}
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
              maxLength={32}
            />

            {/* Weight + Age Stage 2-column row */}
            <View style={styles.twoColRow}>
              <View style={styles.col}>
                <View style={styles.weightLabelRow}>
                  <Text style={styles.labelInline}>{t('weightLabel')}</Text>
                  <View style={styles.unitToggle}>
                    {(['lbs', 'kg'] as WeightUnit[]).map((u) => {
                      const active = unit === u;
                      return (
                        <Pressable
                          key={u}
                          onPress={() => handleToggleUnit(u)}
                          style={[
                            styles.unitBtn,
                            active && styles.unitBtnActive,
                          ]}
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
                <TextInput
                  value={weightText}
                  onChangeText={(v) => {
                    setWeightText(v);
                    if (inlineError) setInlineError(null);
                  }}
                  keyboardType="decimal-pad"
                  placeholder={unit === 'lbs' ? '25' : '11'}
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>{t('ageStageLabel')}</Text>
                <Pressable
                  onPress={() => setAgePickerOpen((prev) => !prev)}
                  style={styles.dropdown}
                  accessibilityRole="button"
                  accessibilityLabel={t('ageStageLabel')}
                >
                  <Text style={styles.dropdownText}>
                    {getLocalizedAgeStageLabel(ageStage, species, t)}
                  </Text>
                  <Ionicons
                    name={agePickerOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {agePickerOpen && (
              <View style={styles.ageDropdownMenu}>
                {AGE_STAGES.map((stage) => {
                  const selected = stage === ageStage;
                  return (
                    <Pressable
                      key={stage}
                      onPress={() => {
                        setAgeStage(stage);
                        setAgePickerOpen(false);
                      }}
                      style={[
                        styles.ageOption,
                        selected && styles.ageOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.ageOptionText,
                          selected && styles.ageOptionTextActive,
                        ]}
                      >
                        {getLocalizedAgeStageLabel(stage, species, t)}
                      </Text>
                      {selected && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color={COLORS.primary}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Allergies comma separated */}
            <Text style={styles.label}>{t('allergiesCommaLabel')}</Text>
            <TextInput
              value={allergiesText}
              onChangeText={setAllergiesText}
              placeholder={t('allergiesCommaPlaceholder')}
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
          </ScrollView>

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && { opacity: 0.92 },
            ]}
          >
            <Text style={styles.saveBtnText}>{t('savePetProfile')}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.input,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.avoidText,
  },
  speciesRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  speciesBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    borderRadius: RADII.input,
    paddingVertical: 13,
  },
  speciesBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  speciesEmoji: {
    fontSize: 17,
  },
  speciesLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  speciesLabelActive: {
    color: COLORS.primaryDark,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 7,
  },
  weightLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  labelInline: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  unitBtn: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  unitBtnActive: {
    backgroundColor: COLORS.white,
  },
  unitText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitTextActive: {
    color: COLORS.text,
    fontWeight: '700',
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 15.5,
    color: COLORS.text,
    marginBottom: 16,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 50,
    marginBottom: 16,
  },
  dropdownText: {
    fontSize: 15.5,
    color: COLORS.text,
  },
  ageDropdownMenu: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    marginTop: -10,
    marginBottom: 16,
    overflow: 'hidden',
  },
  ageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  ageOptionActive: {
    backgroundColor: COLORS.primarySoft,
  },
  ageOptionText: {
    fontSize: 14.5,
    color: COLORS.text,
    fontWeight: '500',
  },
  ageOptionTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
