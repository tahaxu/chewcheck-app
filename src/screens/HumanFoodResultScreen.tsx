import React, { useMemo, useState } from 'react';
import {
  Alert,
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
  buildPersonalizedFoodRule,
  findFoodForAlternative,
  getHumanFoodById,
} from '../data/foods';
import { getPetIngredientById } from '../data/petIngredients';
import { EmergencyVetModal } from '../components/EmergencyVetModal';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import {
  PetProfile,
  PetSpecies,
  formatWeight,
  getAgeStageLabel,
  getSpeciesLabel,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HumanFoodResult'>;

export const HumanFoodResultScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { itemType, itemId, source = 'LOCAL REFERENCE', overrideSpecies } =
    route.params;

  const {
    pets,
    activePet,
    isPro,
    setActivePet,
    isFavorite,
    toggleFavorite,
    recordHumanFoodCheck,
  } = useApp();

  const [previewSpecies, setPreviewSpecies] = useState<PetSpecies | null>(
    overrideSpecies ?? null
  );
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const effectivePet = useMemo<PetProfile>(() => {
    if (!previewSpecies) return activePet;
    return {
      ...activePet,
      species: previewSpecies,
      name: `a ${getSpeciesLabel(previewSpecies)}`,
    };
  }, [activePet, previewSpecies]);

  const humanFood =
    itemType === 'human_food' ? getHumanFoodById(itemId) : undefined;
  const petIngredient =
    itemType === 'pet_ingredient' ? getPetIngredientById(itemId) : undefined;

  const display = useMemo(() => {
    if (humanFood) {
      const rule = buildPersonalizedFoodRule(humanFood, effectivePet);
      return {
        headerLabel: 'HUMAN FOOD RESULT',
        name: humanFood.name,
        verdict: rule.verdict,
        whyItMatters: rule.whyItMatters,
        servingAndPrepTips: rule.servingAndPrepTips,
        warningSigns: rule.warningSigns,
        saferAlternatives: rule.saferAlternatives,
      };
    }
    if (petIngredient) {
      const matchedAllergy = effectivePet.allergies.find(
        (a) =>
          a !== 'None / Not Sure' &&
          petIngredient.allergenTags.some(
            (t) => t.toLowerCase() === a.toLowerCase()
          )
      );
      return {
        headerLabel: 'PET INGREDIENT RESULT',
        name: petIngredient.name,
        verdict: matchedAllergy ? 'avoid' : petIngredient.verdict,
        whyItMatters: matchedAllergy
          ? `Allergy match: ${effectivePet.name} has "${matchedAllergy}" saved. ${petIngredient.whyItMatters}`
          : petIngredient.whyItMatters,
        servingAndPrepTips: petIngredient.servingAndPrepTips,
        warningSigns: petIngredient.warningSigns,
        saferAlternatives: petIngredient.saferAlternatives,
      };
    }
    return null;
  }, [humanFood, petIngredient, effectivePet]);

  const favorited = isFavorite(itemType, itemId);

  if (!display) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Item not found</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const meta = VERDICT_META[display.verdict];
  const petBadgeText = previewSpecies
    ? `Preview • ${getSpeciesLabel(previewSpecies)} • ${getAgeStageLabel(
        effectivePet.ageStage,
        effectivePet.species
      )} • ${formatWeight(effectivePet.weight, effectivePet.weightUnit)}`
    : `For ${effectivePet.name} • ${getSpeciesLabel(
        effectivePet.species
      )} • ${getAgeStageLabel(
        effectivePet.ageStage,
        effectivePet.species
      )} • ${formatWeight(effectivePet.weight, effectivePet.weightUnit)}`;

  const handleAlternativePress = (altLabel: string) => {
    const matchedFood = findFoodForAlternative(altLabel);
    if (matchedFood) {
      recordHumanFoodCheck(matchedFood, activePet, 'LOCAL REFERENCE');
      navigation.push('HumanFoodResult', {
        itemType: 'human_food',
        itemId: matchedFood.id,
        source: 'LOCAL REFERENCE',
        overrideSpecies: previewSpecies ?? undefined,
      });
      return;
    }
    Alert.alert(
      altLabel,
      'Always verify treats are plain, unseasoned, and matched to your pet’s allergies and portion size.'
    );
  };

  const handleAddPet = () => {
    if (pets.length >= 1 && !isPro) {
      navigation.navigate('Paywall');
      return;
    }
    navigation.navigate('OnboardingPetSpecies', { mode: 'add' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.roundBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>

        <Text style={styles.headerLabel}>{display.headerLabel}</Text>

        <Pressable
          onPress={() => toggleFavorite(itemType, itemId)}
          style={({ pressed }) => [
            styles.roundBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            favorited ? 'Remove from favorites' : 'Save to favorites'
          }
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={20}
            color={favorited ? COLORS.avoid : COLORS.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed Verdict Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: meta.color }]}>
          <Text style={styles.heroSource}>{source}</Text>
          <Text style={styles.heroTitle}>{meta.heroTitle}</Text>
          <Text style={styles.heroFoodName}>{display.name}</Text>

          <View style={styles.petBadge}>
            <Text style={styles.petBadgeText}>{petBadgeText}</Text>
          </View>
        </View>

        {/* Emergency Vet Info Button */}
        {(display.verdict === 'avoid' || display.verdict === 'caution') && (
          <Pressable
            onPress={() => setEmergencyOpen(true)}
            style={({ pressed }) => [
              styles.emergencyBtn,
              display.verdict === 'caution' && styles.emergencyBtnCaution,
              pressed && { opacity: 0.85 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Emergency Vet Info"
          >
            <Ionicons
              name="warning-outline"
              size={18}
              color={
                display.verdict === 'avoid'
                  ? COLORS.avoidText
                  : COLORS.cautionText
              }
            />
            <Text
              style={[
                styles.emergencyBtnText,
                display.verdict === 'caution' && { color: COLORS.cautionText },
              ]}
            >
              Emergency Vet Info
            </Text>
          </Pressable>
        )}

        {/* Why It Matters */}
        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>WHY IT MATTERS</Text>
          <Text style={styles.cardBody}>{display.whyItMatters}</Text>
        </View>

        {/* Serving & Prep Tips */}
        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>SERVING &amp; PREP TIPS</Text>
          <Text style={styles.cardBody}>{display.servingAndPrepTips}</Text>
        </View>

        {/* Warning Signs */}
        <View style={styles.infoCard}>
          <Text style={styles.cardLabelRed}>WARNING SIGNS</Text>
          {display.warningSigns.map((sign) => (
            <View key={sign} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{sign}</Text>
            </View>
          ))}
        </View>

        {/* Safer Alternatives */}
        {display.saferAlternatives.length > 0 && (
          <View style={styles.infoCard}>
            <Text style={styles.cardLabelGreen}>SAFER ALTERNATIVES</Text>
            <View style={styles.altRow}>
              {display.saferAlternatives.map((alt) => (
                <Pressable
                  key={alt}
                  onPress={() => handleAlternativePress(alt)}
                  style={({ pressed }) => [
                    styles.altPill,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.altText}>{alt}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <Pressable
            onPress={() => setSwitcherOpen(true)}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.secondaryBtnText}>Check for Another Pet</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              navigation.navigate('Scan', {
                mode: itemType === 'pet_ingredient' ? 'label' : 'human',
              })
            }
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.primaryBtnText}>Scan Another</Text>
          </Pressable>
        </View>

        <Text style={styles.footerDisclaimer}>
          General info only — not veterinary advice.
        </Text>
      </ScrollView>

      <EmergencyVetModal
        visible={emergencyOpen}
        pet={effectivePet}
        foodName={display.name}
        onClose={() => setEmergencyOpen(false)}
      />

      <PetSwitcherModal
        visible={switcherOpen}
        pets={pets.length > 0 ? pets : [activePet]}
        activePetId={activePet.id}
        onClose={() => setSwitcherOpen(false)}
        onSelectPet={(pet) => setActivePet(pet.id)}
        onAddPet={handleAddPet}
        allowSpeciesPreview
        previewSpecies={previewSpecies}
        onSelectPreviewSpecies={setPreviewSpecies}
      />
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
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  roundBtn: {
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
  headerLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 24,
    gap: 12,
  },
  heroCard: {
    borderRadius: RADII.hero,
    padding: 20,
    ...SHADOWS.card,
  },
  heroSource: {
    fontSize: 11.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  heroFoodName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 14,
  },
  petBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  petBadgeText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.white,
  },
  emergencyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.input,
    paddingVertical: 13,
  },
  emergencyBtnCaution: {
    backgroundColor: COLORS.cautionSoft,
    borderColor: COLORS.cautionBorder,
  },
  emergencyBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.avoidText,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 17,
    ...SHADOWS.soft,
  },
  cardLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  cardLabelRed: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.avoid,
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  cardLabelGreen: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.safe,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  cardBody: {
    fontSize: 14.5,
    lineHeight: 22,
    color: COLORS.text,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 5,
  },
  bullet: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 21,
  },
  bulletText: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.text,
  },
  altRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  altPill: {
    backgroundColor: COLORS.safeBg,
    borderRadius: RADII.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  altText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.safeText,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    paddingVertical: 15,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  secondaryBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  footerDisclaimer: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 14,
  },
  backFallbackBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  backFallbackText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});
