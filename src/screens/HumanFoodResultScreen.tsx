import React, { useMemo, useState } from 'react';
import {
  Image,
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
  buildPersonalizedFoodRule,
  findFoodForAlternative,
  getHumanFoodById,
} from '../data/foods';
import { PET_INGREDIENTS, getPetIngredientById } from '../data/petIngredients';
import { PET_INGREDIENTS_TR } from '../data/petIngredients.tr';
import {
  getLocalizedHumanFood,
  getLocalizedPetIngredient,
} from '../data/localizedData';
import {
  getLocalizedAgeStageLabel,
  getLocalizedAllergyLabel,
  getLocalizedSpeciesLabel,
} from '../i18n/translations';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import { PetProfile, PetSpecies, formatWeight } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HumanFoodResult'>;

export const HumanFoodResultScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const {
    itemType,
    itemId,
    source = 'LOCAL REFERENCE',
    overrideSpecies,
    photoUri,
    aiFood: routeAiFood,
  } = route.params;

  const {
    pets,
    activePet,
    aiFoods,
    isPro,
    setActivePet,
    isFavorite,
    toggleFavorite,
    recordHumanFoodCheck,
    recordPetIngredientCheck,
  } = useApp();
  const { language, t } = useI18n();
  const { showAlert } = useAppAlert();

  const [previewSpecies, setPreviewSpecies] = useState<PetSpecies | null>(
    overrideSpecies ?? null
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const effectivePet = useMemo<PetProfile>(() => {
    if (!previewSpecies) return activePet;
    return {
      ...activePet,
      species: previewSpecies,
      name: t('previewPetName', {
        species: getLocalizedSpeciesLabel(previewSpecies, t),
      }),
    };
  }, [activePet, previewSpecies, t]);

  const rawHumanFood =
    itemType === 'human_food'
      ? getHumanFoodById(itemId) ??
        routeAiFood ??
        aiFoods.find((f) => f.id === itemId)
      : undefined;
  const rawPetIngredient =
    itemType === 'pet_ingredient' ? getPetIngredientById(itemId) : undefined;

  const humanFood = useMemo(
    () =>
      rawHumanFood
        ? getLocalizedHumanFood(rawHumanFood, language, t)
        : undefined,
    [rawHumanFood, language, t]
  );
  const petIngredient = useMemo(
    () =>
      rawPetIngredient
        ? getLocalizedPetIngredient(rawPetIngredient, language)
        : undefined,
    [rawPetIngredient, language]
  );

  const display = useMemo(() => {
    if (humanFood) {
      const rule = buildPersonalizedFoodRule(humanFood, effectivePet, t);
      return {
        headerLabel: t('humanFoodResult'),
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
            (tg) => tg.toLowerCase() === a.toLowerCase()
          )
      );
      const localizedAllergy = matchedAllergy
        ? getLocalizedAllergyLabel(matchedAllergy, t)
        : '';
      return {
        headerLabel: t('petIngredientResult'),
        name: petIngredient.name,
        verdict: matchedAllergy ? 'avoid' : petIngredient.verdict,
        whyItMatters: matchedAllergy
          ? `${t('labelAllergyMatchPrefix', {
              name: effectivePet.name,
              allergy: localizedAllergy,
            })} ${petIngredient.whyItMatters}`
          : petIngredient.whyItMatters,
        servingAndPrepTips: petIngredient.servingAndPrepTips,
        warningSigns: petIngredient.warningSigns,
        saferAlternatives: petIngredient.saferAlternatives,
      };
    }
    return null;
  }, [humanFood, petIngredient, effectivePet, t]);

  const favorited = isFavorite(itemType, itemId);

  if (!display) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>{t('itemNotFound')}</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackText}>{t('goBack')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const meta = VERDICT_META[display.verdict];
  const heroTitle =
    display.verdict === 'avoid'
      ? t('heroAvoid')
      : display.verdict === 'caution'
      ? t('heroCaution')
      : t('heroSafe');

  const sourceLabel =
    source === 'AI ANALYSIS'
      ? t('aiAnalysisBadge')
      : source === 'QUICK CHECK'
      ? t('quickCheckBadge')
      : t('localReferenceBadge');

  const petBadgeText = previewSpecies
    ? `${getLocalizedSpeciesLabel(previewSpecies, t)} • ${getLocalizedAgeStageLabel(
        effectivePet.ageStage,
        effectivePet.species,
        t
      )} • ${formatWeight(effectivePet.weight, effectivePet.weightUnit)}`
    : `${effectivePet.name} • ${getLocalizedSpeciesLabel(
        effectivePet.species,
        t
      )} • ${getLocalizedAgeStageLabel(
        effectivePet.ageStage,
        effectivePet.species,
        t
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

    const norm = altLabel.trim().toLowerCase();
    const matchedIng = PET_INGREDIENTS.find((ing) => {
      const trItem = PET_INGREDIENTS_TR[ing.id];
      const names = [ing.name, ...(trItem ? [trItem.name] : [])].map((n) =>
        n.toLowerCase()
      );
      const keywords = [
        ...ing.keywords,
        ...(trItem ? trItem.keywords : []),
      ].map((k) => k.toLowerCase());
      return (
        names.some((n) => n === norm || n.includes(norm) || norm.includes(n)) ||
        keywords.some((k) => k === norm)
      );
    });
    if (matchedIng) {
      recordPetIngredientCheck(matchedIng, activePet);
      navigation.push('HumanFoodResult', {
        itemType: 'pet_ingredient',
        itemId: matchedIng.id,
        source: 'LOCAL REFERENCE',
        overrideSpecies: previewSpecies ?? undefined,
      });
      return;
    }

    showAlert({
      title: altLabel,
      message: t('alternativeSearchPrompt', { alt: altLabel }),
      tone: 'info',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('tabSearch'),
          onPress: () =>
            navigation.navigate('MainTabs', {
              screen: 'Search',
              params: { initialQuery: altLabel },
            } as never),
        },
      ],
    });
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
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.roundBtn,
            pressed && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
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
          accessibilityLabel={t('toggleFavoriteA11y')}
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
        <View style={[styles.heroCard, { backgroundColor: meta.color }]}>
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroSource}>{sourceLabel}</Text>
              <Text style={styles.heroTitle}>{heroTitle}</Text>
              <Text style={styles.heroFoodName}>{display.name}</Text>
            </View>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoThumb} />
            ) : null}
          </View>

          <View style={styles.petBadge}>
            <Text style={styles.petBadgeText}>{petBadgeText}</Text>
          </View>
        </View>

        {(display.verdict === 'avoid' || display.verdict === 'caution') && (
          <Pressable
            onPress={() =>
              navigation.navigate('EmergencyInfo', { foodName: display.name })
            }
            style={({ pressed }) => [
              styles.emergencyBtn,
              display.verdict === 'caution' && styles.emergencyBtnCaution,
              pressed && { opacity: 0.85 },
            ]}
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
              {t('emergencyVetInfo')}
            </Text>
          </Pressable>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>{t('whyItMatters')}</Text>
          <Text style={styles.cardBody}>{display.whyItMatters}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardLabel}>{t('servingAndPrepTips')}</Text>
          <Text style={styles.cardBody}>{display.servingAndPrepTips}</Text>
        </View>

        {display.warningSigns.length > 0 && (
          <View style={styles.infoCard}>
            <Text style={styles.cardLabelRed}>{t('warningSigns')}</Text>
            {display.warningSigns.map((sign) => (
              <View key={sign} style={styles.bulletRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.bulletText}>{sign}</Text>
              </View>
            ))}
          </View>
        )}

        {display.saferAlternatives.length > 0 && (
          <View style={styles.infoCard}>
            <Text style={styles.cardLabelGreen}>{t('saferAlternatives')}</Text>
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

        <View style={styles.bottomActions}>
          <Pressable
            onPress={() => setSwitcherOpen(true)}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.secondaryBtnText}>
              {t('checkForAnotherPet')}
            </Text>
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
            <Text style={styles.primaryBtnText}>{t('scanAnother')}</Text>
          </Pressable>
        </View>

        <Text style={styles.footerDisclaimer}>{t('generalDisclaimer')}</Text>
      </ScrollView>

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
  safe: { flex: 1, backgroundColor: COLORS.bg },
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
  heroCard: { borderRadius: RADII.hero, padding: 20, ...SHADOWS.card },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  photoThumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  heroSource: {
    fontSize: 11.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  heroTitle: {
    fontSize: 27,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  heroFoodName: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  petBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  petBadgeText: { fontSize: 12.5, fontWeight: '600', color: COLORS.white },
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
  emergencyBtnText: { fontSize: 14.5, fontWeight: '700', color: COLORS.avoidText },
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
  cardBody: { fontSize: 14.5, lineHeight: 22, color: COLORS.text },
  bulletRow: { flexDirection: 'row', gap: 8, marginBottom: 5 },
  bullet: { fontSize: 15, color: COLORS.text, lineHeight: 21 },
  bulletText: { flex: 1, fontSize: 14.5, lineHeight: 21, color: COLORS.text },
  altRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  altPill: {
    backgroundColor: COLORS.safeBg,
    borderRadius: RADII.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  altText: { fontSize: 13, fontWeight: '700', color: COLORS.safeText },
  bottomActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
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
  primaryBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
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
  backFallbackText: { color: COLORS.white, fontWeight: '700' },
});
