import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { OnboardingProgressBar } from '../components/OnboardingProgressBar';
import { useApp, useI18n } from '../context/AppContext';
import {
  getLocalizedAllergyLabel,
  getLocalizedHealthTagLabel,
} from '../i18n/translations';
import {
  COMMON_ALLERGIES,
  OPTIONAL_HEALTH_TAGS,
  OptionalHealthTag,
} from '../types/chewcheck';
import { COLORS, RADII } from '../theme/theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'OnboardingAllergies'
>;

export const OnboardingAllergiesScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { draft } = route.params;
  const { addPet, updatePet } = useApp();
  const { t } = useI18n();

  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(
    draft.allergies
  );
  const [customInput, setCustomInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<OptionalHealthTag[]>(
    draft.tags as OptionalHealthTag[]
  );

  const chipList = useMemo(() => {
    const base = Array.from(COMMON_ALLERGIES);
    const extras = selectedAllergies.filter(
      (a) => !base.some((b) => b.toLowerCase() === a.toLowerCase())
    );
    return [...base, ...extras];
  }, [selectedAllergies]);

  const toggleAllergy = (item: string) => {
    if (item === 'None / Not Sure') {
      setSelectedAllergies((prev) =>
        prev.includes(item) ? [] : ['None / Not Sure']
      );
      return;
    }
    setSelectedAllergies((prev) => {
      const withoutNone = prev.filter((a) => a !== 'None / Not Sure');
      if (withoutNone.includes(item)) {
        return withoutNone.filter((a) => a !== item);
      }
      return [...withoutNone, item];
    });
  };

  const handleAddCustom = () => {
    const clean = customInput.trim();
    if (!clean) return;
    setSelectedAllergies((prev) => {
      const withoutNone = prev.filter((a) => a !== 'None / Not Sure');
      if (withoutNone.some((a) => a.toLowerCase() === clean.toLowerCase())) {
        return withoutNone;
      }
      return [...withoutNone, clean];
    });
    setCustomInput('');
  };

  const toggleTag = (tag: OptionalHealthTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((tg) => tg !== tag) : [...prev, tag]
    );
  };

  const handleFinish = () => {
    const allergies =
      selectedAllergies.length > 0 ? selectedAllergies : ['None / Not Sure'];

    if (draft.mode === 'add') {
      addPet(
        {
          species: draft.species,
          name: draft.name,
          ageStage: draft.ageStage,
          weight: draft.weight,
          weightUnit: draft.weightUnit,
          breed: draft.breed,
          allergies,
          tags: selectedTags,
        },
        true
      );
      navigation.navigate('MainTabs', { screen: 'Pets' });
      return;
    }

    if (draft.mode === 'edit' && draft.editPetId) {
      updatePet(draft.editPetId, {
        species: draft.species,
        name: draft.name,
        ageStage: draft.ageStage,
        weight: draft.weight,
        weightUnit: draft.weightUnit,
        breed: draft.breed,
        allergies,
        tags: selectedTags,
      });
      navigation.navigate('MainTabs', { screen: 'Pets' });
      return;
    }

    navigation.navigate('OnboardingSetup', {
      draft: {
        ...draft,
        allergies,
        tags: selectedTags,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <OnboardingProgressBar step={3} />

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>{t('onboardingAllergiesTitle')}</Text>
          <Text style={styles.subtitle}>
            {t('onboardingAllergiesSubtitle')}
          </Text>

          <View style={styles.chipsWrap}>
            {chipList.map((allergy) => {
              const active = selectedAllergies.includes(allergy);
              return (
                <Pressable
                  key={allergy}
                  onPress={() => toggleAllergy(allergy)}
                  style={[styles.chip, active && styles.chipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {getLocalizedAllergyLabel(allergy, t)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.customRow}>
            <TextInput
              value={customInput}
              onChangeText={setCustomInput}
              placeholder={t('onboardingCustomAllergyPlaceholder')}
              placeholderTextColor={COLORS.textMuted}
              style={styles.customInput}
              returnKeyType="done"
              onSubmitEditing={handleAddCustom}
            />
            <Pressable
              onPress={handleAddCustom}
              style={({ pressed }) => [
                styles.addBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.addBtnText}>{t('add')}</Text>
            </Pressable>
          </View>

          <Text style={styles.sectionLabel}>
            {t('onboardingOptionalTagsField')}
          </Text>
          <View style={styles.chipsWrap}>
            {OPTIONAL_HEALTH_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.chip, active && styles.chipTagActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {getLocalizedHealthTagLabel(tag, t)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.bottomRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.backText}>{t('back')}</Text>
          </Pressable>
          <Pressable
            onPress={handleFinish}
            style={({ pressed }) => [
              styles.createBtn,
              pressed && { opacity: 0.92 },
            ]}
          >
            <Text style={styles.createText}>
              {draft.mode === 'onboarding'
                ? t('onboardingCreateProfileBtn')
                : t('savePetProfile')}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  chipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  chipTagActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    marginBottom: 28,
  },
  customInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14.5,
    color: COLORS.text,
  },
  addBtn: {
    backgroundColor: COLORS.dark,
    borderRadius: RADII.input,
    paddingHorizontal: 20,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 14,
  },
  backBtn: {
    width: 92,
    borderRadius: RADII.button,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  createBtn: {
    flex: 1,
    borderRadius: RADII.button,
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
