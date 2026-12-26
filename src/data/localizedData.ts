import { LanguageCode } from '../i18n/languages';
import { TranslateFn } from '../i18n/translations';
import { HumanFoodItem, PetIngredientItem } from '../types/chewcheck';
import { HUMAN_FOODS_TR } from './foods.tr';
import { PET_INGREDIENTS_TR } from './petIngredients.tr';

const QUICK_FOOD_I18N_KEYS: Record<string, keyof import('../i18n/locales/types').Translations> = {
  chocolate: 'foodChocolate',
  'grapes-raisins': 'foodGrapes',
  onion: 'foodOnion',
  xylitol: 'foodXylitol',
  avocado: 'foodAvocado',
  garlic: 'foodGarlic',
  cheese: 'foodCheese',
  apple: 'foodApple',
};

export function getLocalizedHumanFood(
  food: HumanFoodItem,
  lang: LanguageCode,
  t?: TranslateFn
): HumanFoodItem {
  if (food.id.startsWith('ai_')) return food;
  if (lang === 'tr') {
    const trItem = HUMAN_FOODS_TR[food.id];
    if (trItem) {
      return {
        ...food,
        name: trItem.name,
        shortName: trItem.shortName,
        keywords: Array.from(new Set([...food.keywords, ...trItem.keywords])),
        dog: trItem.dog,
        cat: trItem.cat,
      };
    }
  }
  const quickKey = QUICK_FOOD_I18N_KEYS[food.id];
  if (t && quickKey && lang !== 'en') {
    return {
      ...food,
      shortName: t(quickKey),
    };
  }
  return food;
}

export function getLocalizedPetIngredient(
  ing: PetIngredientItem,
  lang: LanguageCode
): PetIngredientItem {
  if (lang === 'tr') {
    const trItem = PET_INGREDIENTS_TR[ing.id];
    if (trItem) {
      return {
        ...ing,
        name: trItem.name,
        keywords: Array.from(new Set([...ing.keywords, ...trItem.keywords])),
        whyItMatters: trItem.whyItMatters,
        servingAndPrepTips: trItem.servingAndPrepTips,
        warningSigns: trItem.warningSigns,
        saferAlternatives: trItem.saferAlternatives,
      };
    }
  }
  return ing;
}

export function getLocalizedSamplePetLabels(t: TranslateFn) {
  return [
    {
      id: 'sample-clean',
      emoji: '🐟',
      title: t('sampleLabelCleanTitle'),
      subtitle: t('sampleLabelCleanSub'),
      ingredients:
        'Deboned Salmon, Salmon Meal, Sweet Potato, Pumpkin, Oatmeal, Salmon Oil, Flaxseed, Blueberries, Dried Chicory Root, Taurine, Mixed Tocopherols',
    },
    {
      id: 'sample-allergen',
      emoji: '🍗',
      title: t('sampleLabelAllergenTitle'),
      subtitle: t('sampleLabelAllergenSub'),
      ingredients:
        'Deboned Chicken, Chicken Meal, Ground Corn, Soybean Meal, Wheat Gluten, Chicken Fat, Brewers Rice, Dried Egg Product, Salt, Mixed Tocopherols',
    },
    {
      id: 'sample-watchout',
      emoji: '⚠️',
      title: t('sampleLabelWatchoutTitle'),
      subtitle: t('sampleLabelWatchoutSub'),
      ingredients:
        'Meat By-Product Meal, Corn Syrup, Wheat Flour, Animal Fat, Propylene Glycol, Artificial Color Red 40, BHA, BHT, Garlic Powder',
    },
  ] as const;
}

export function getLocalizedHumanQuickSamples(t: TranslateFn) {
  return [
    { id: 'avocado', emoji: '🥑', label: t('foodFreshAvocado') },
    { id: 'chocolate', emoji: '🍫', label: t('foodDarkChocolateBar') },
    { id: 'grapes-raisins', emoji: '🍇', label: t('foodGrapesRaisins') },
    { id: 'onion', emoji: '🧅', label: t('foodOnion') },
    { id: 'cheese', emoji: '🧀', label: t('foodCheese') },
    { id: 'apple', emoji: '🍎', label: t('foodAppleSlices') },
  ] as const;
}
