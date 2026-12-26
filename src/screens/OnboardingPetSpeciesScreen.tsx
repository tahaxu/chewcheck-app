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
import { PetDraft, RootStackParamList } from '../navigation/types';
import { OnboardingProgressBar } from '../components/OnboardingProgressBar';
import { useApp, useI18n } from '../context/AppContext';
import { PetSpecies } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'OnboardingPetSpecies'
>;

export const OnboardingPetSpeciesScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { pets, defaultWeightUnit } = useApp();
  const { t } = useI18n();
  const mode = route.params?.mode ?? 'onboarding';
  const editPetId = route.params?.editPetId;
  const existing =
    mode === 'edit' && editPetId
      ? pets.find((p) => p.id === editPetId)
      : undefined;

  const [species, setSpecies] = useState<PetSpecies | null>(
    existing?.species ?? null
  );
  const [name, setName] = useState(existing?.name ?? '');

  const canContinue = species !== null && name.trim().length > 0;

  const handleContinue = () => {
    if (!canContinue || !species) return;
    const speciesChanged = existing && existing.species !== species;
    const draft: PetDraft = {
      mode,
      editPetId,
      species,
      name: name.trim(),
      ageStage: existing?.ageStage ?? 'adult',
      weight: existing?.weight ?? (defaultWeightUnit === 'kg' ? 11 : 25),
      weightUnit: existing?.weightUnit ?? defaultWeightUnit,
      breed: speciesChanged ? undefined : existing?.breed,
      allergies: existing?.allergies ?? [],
      tags: existing?.tags ?? [],
    };
    navigation.navigate('OnboardingPetBasics', { draft });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topHeader}>
          <OnboardingProgressBar step={1} />
          {mode !== 'onboarding' && (
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('cancel')}
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          )}
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {mode === 'edit'
              ? t('onboardingEditPetTitle', {
                  name: existing?.name ?? t('fallbackPetName'),
                })
              : mode === 'add'
              ? t('onboardingAddPetTitle')
              : t('onboardingSpeciesTitle')}
          </Text>
          <Text style={styles.subtitle}>{t('onboardingSpeciesSubtitle')}</Text>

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
                  style={({ pressed }) => [
                    styles.speciesCard,
                    active && styles.speciesCardActive,
                    pressed && { transform: [{ scale: 0.98 }] },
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

          <Text style={styles.fieldLabel}>{t('onboardingPetNameField')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('onboardingPetNamePlaceholder')}
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            maxLength={32}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={handleContinue}
          />
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleContinue}
            disabled={!canContinue}
            style={({ pressed }) => [
              styles.continueBtn,
              canContinue
                ? styles.continueBtnActive
                : styles.continueBtnDisabled,
              canContinue && pressed && { opacity: 0.92 },
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canContinue }}
          >
            <Text
              style={[
                styles.continueText,
                !canContinue && styles.continueTextDisabled,
              ]}
            >
              {t('continueBtn')}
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
  topHeader: {
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    right: 20,
    top: 22,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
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
  speciesRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 30,
  },
  speciesCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.hero,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    ...SHADOWS.soft,
  },
  speciesCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  speciesEmoji: {
    fontSize: 44,
  },
  speciesLabel: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  speciesLabelActive: {
    color: COLORS.primaryDark,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 16,
    height: 54,
    fontSize: 16,
    color: COLORS.text,
  },
  bottomBar: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 14,
  },
  continueBtn: {
    borderRadius: RADII.button,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnActive: {
    backgroundColor: COLORS.primary,
  },
  continueBtnDisabled: {
    backgroundColor: COLORS.disabledBg,
  },
  continueText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  continueTextDisabled: {
    color: COLORS.disabledText,
  },
});
