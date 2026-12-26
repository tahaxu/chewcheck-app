import React, { useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { OnboardingProgressBar } from '../components/OnboardingProgressBar';
import { BreedPickerModal } from '../components/BreedPickerModal';
import { useI18n } from '../context/AppContext';
import { useAppAlert } from '../context/AlertContext';
import { getLocalizedAgeStageLabel } from '../i18n/translations';
import { AgeStage, WeightUnit, convertWeight } from '../types/chewcheck';
import { COLORS, RADII } from '../theme/theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'OnboardingPetBasics'
>;

const AGE_STAGES: AgeStage[] = ['puppy_kitten', 'adult', 'senior'];

export const OnboardingPetBasicsScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { draft } = route.params;
  const { t } = useI18n();
  const { showAlert } = useAppAlert();

  const [ageStage, setAgeStage] = useState<AgeStage>(draft.ageStage);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(draft.weightUnit);
  const [weightText, setWeightText] = useState(
    draft.weight > 0 ? String(draft.weight) : draft.weightUnit === 'kg' ? '11' : '25'
  );
  const [breed, setBreed] = useState(draft.breed ?? '');
  const [breedModalVisible, setBreedModalVisible] = useState(false);

  const handleToggleUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === weightUnit) return;
    const numeric = parseFloat(weightText.replace(',', '.'));
    if (Number.isFinite(numeric) && numeric > 0) {
      const converted = convertWeight(numeric, weightUnit, nextUnit);
      setWeightText(String(converted));
    }
    setWeightUnit(nextUnit);
  };

  const handleContinue = () => {
    const parsed = parseFloat(weightText.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 400) {
      showAlert({
        title: t('onboardingInvalidWeightTitle'),
        message: t('onboardingInvalidWeightBody', {
          name: draft.name,
          unit: weightUnit === 'lbs' ? t('lbsUnit') : t('kgUnit'),
        }),
        tone: 'warning',
      });
      return;
    }

    navigation.navigate('OnboardingAllergies', {
      draft: {
        ...draft,
        ageStage,
        weight: Math.round(parsed * 10) / 10,
        weightUnit,
        breed: breed.trim() || undefined,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <OnboardingProgressBar step={2} />

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {t('onboardingBasicsTitle', { name: draft.name })}
          </Text>
          <Text style={styles.subtitle}>{t('onboardingBasicsSubtitle')}</Text>

          <Text style={styles.fieldLabel}>{t('onboardingAgeStageField')}</Text>
          <View style={styles.ageRow}>
            {AGE_STAGES.map((stage) => {
              const active = ageStage === stage;
              return (
                <Pressable
                  key={stage}
                  onPress={() => setAgeStage(stage)}
                  style={[styles.ageBtn, active && styles.ageBtnActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text
                    style={[styles.ageText, active && styles.ageTextActive]}
                  >
                    {getLocalizedAgeStageLabel(stage, draft.species, t)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.weightHeader}>
            <Text style={styles.fieldLabelInline}>
              {t('onboardingWeightField')}
            </Text>
            <View style={styles.unitToggle}>
              {(['lbs', 'kg'] as WeightUnit[]).map((unit) => {
                const active = weightUnit === unit;
                return (
                  <Pressable
                    key={unit}
                    onPress={() => handleToggleUnit(unit)}
                    style={[styles.unitBtn, active && styles.unitBtnActive]}
                  >
                    <Text
                      style={[styles.unitText, active && styles.unitTextActive]}
                    >
                      {unit === 'lbs' ? t('lbsUnit') : t('kgUnit')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <TextInput
            value={weightText}
            onChangeText={setWeightText}
            keyboardType="decimal-pad"
            placeholder={weightUnit === 'lbs' ? '25' : '11'}
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            returnKeyType="done"
          />

          <Text style={[styles.fieldLabel, { marginTop: 22 }]}>
            {t('onboardingBreedField')}
          </Text>
          <Pressable
            onPress={() => setBreedModalVisible(true)}
            style={styles.dropdown}
            accessibilityRole="button"
            accessibilityLabel={t('onboardingBreedPlaceholder')}
          >
            <Text
              style={[
                styles.dropdownText,
                !breed && { color: COLORS.textMuted },
              ]}
            >
              {breed || t('onboardingBreedPlaceholder')}
            </Text>
            <Ionicons
              name="chevron-down"
              size={18}
              color={COLORS.textSecondary}
            />
          </Pressable>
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
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueBtn,
              pressed && { opacity: 0.92 },
            ]}
          >
            <Text style={styles.continueText}>{t('continueBtn')}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <BreedPickerModal
        visible={breedModalVisible}
        species={draft.species}
        selectedBreed={breed}
        onSelect={setBreed}
        onClose={() => setBreedModalVisible(false)}
      />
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
    marginBottom: 28,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  fieldLabelInline: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
  },
  ageRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 26,
  },
  ageBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  ageBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  ageText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  ageTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  weightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  unitBtn: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 8,
  },
  unitBtnActive: {
    backgroundColor: COLORS.white,
  },
  unitText: {
    fontSize: 13,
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
    paddingHorizontal: 16,
    height: 54,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 16,
    height: 54,
  },
  dropdownText: {
    fontSize: 16,
    color: COLORS.text,
  },
  bottomRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 14,
  },
  backBtn: {
    width: 96,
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
  continueBtn: {
    flex: 1,
    borderRadius: RADII.button,
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
