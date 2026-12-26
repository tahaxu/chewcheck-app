import { AgeStage, PetSpecies } from '../types/chewcheck';
import { LanguageCode } from './languages';
import { Translations } from './locales/types';
import { en } from './locales/en';
import { tr } from './locales/tr';
import { de } from './locales/de';
import { fr } from './locales/fr';
import { es } from './locales/es';
import { it } from './locales/it';
import { nl } from './locales/nl';
import { sv } from './locales/sv';
import { da } from './locales/da';
import { no } from './locales/no';
import { fi } from './locales/fi';
import { ja } from './locales/ja';
import { ko } from './locales/ko';

export type { Translations };
export type TranslateFn = (
  key: keyof Translations,
  vars?: Record<string, string | number>
) => string;

const ALL_TRANSLATIONS: Record<LanguageCode, Translations> = {
  en,
  tr,
  de,
  fr,
  es,
  it,
  nl,
  sv,
  da,
  no,
  fi,
  ja,
  ko,
};

export function getTranslations(code: LanguageCode): Translations {
  return ALL_TRANSLATIONS[code] ?? en;
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function createTranslator(code: LanguageCode): TranslateFn {
  const strings = getTranslations(code);
  return (key, vars) => {
    const raw = strings[key] ?? en[key] ?? String(key);
    return vars ? formatTemplate(raw, vars) : raw;
  };
}

export function formatRelativeTimeLocalized(
  timestamp: number,
  t: TranslateFn
): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return t('timeJustNow');
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return t('timeMinutesAgo', { n: diffMin });
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return t('timeHoursAgo', { n: diffHr });
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return t('timeYesterday');
  return t('timeDaysAgo', { n: diffDays });
}

export function getLocalizedSpeciesLabel(
  species: PetSpecies,
  t: TranslateFn
): string {
  return species === 'dog' ? t('dog') : t('cat');
}

export function getLocalizedAgeStageLabel(
  stage: AgeStage,
  species: PetSpecies,
  t: TranslateFn
): string {
  if (stage === 'puppy_kitten') return species === 'dog' ? t('puppy') : t('kitten');
  if (stage === 'senior') return t('senior');
  return t('adult');
}

export function getLocalizedAllergyLabel(
  allergy: string,
  t: TranslateFn
): string {
  switch (allergy.trim().toLowerCase()) {
    case 'chicken':
      return t('allergyChicken');
    case 'beef':
      return t('allergyBeef');
    case 'grain / wheat':
      return t('allergyGrainWheat');
    case 'dairy':
      return t('allergyDairy');
    case 'fish':
      return t('allergyFish');
    case 'soy':
      return t('allergySoy');
    case 'corn':
      return t('allergyCorn');
    case 'none / not sure':
      return t('allergyNone');
    default:
      return allergy;
  }
}

export function getLocalizedHealthTagLabel(
  tag: string,
  t: TranslateFn
): string {
  switch (tag) {
    case 'Sensitive Stomach':
      return t('tagSensitiveStomach');
    case 'Weight Control':
      return t('tagWeightControl');
    case 'Senior / Kidney Care':
      return t('tagSeniorKidney');
    default:
      return tag;
  }
}

export function getLocalizedCategoryLabel(
  category: string,
  t: TranslateFn
): string {
  switch (category) {
    case 'Fruits':
      return t('catFruits');
    case 'Vegetables':
      return t('catVegetables');
    case 'Meat & Fish':
      return t('catMeatFish');
    case 'Dairy':
      return t('catDairy');
    case 'Nuts & Seeds':
      return t('catNutsSeeds');
    case 'Seasonings':
      return t('catSeasonings');
    case 'Pantry & Sweets':
      return t('catPantrySweets');
    case 'Protein':
      return t('catPetProtein');
    case 'Supplement':
      return t('catPetSupplement');
    case 'Healthy Fat':
      return t('catPetHealthyFat');
    case 'Preservative':
      return t('catPetPreservative');
    case 'Grain':
      return t('catPetGrain');
    case 'Produce':
      return t('catPetProduce');
    case 'Prebiotic':
      return t('catPetPrebiotic');
    case 'Filler / Protein':
      return t('catPetFillerProtein');
    case 'Grain / Filler':
      return t('catPetGrainFiller');
    case 'Filler / Legume':
      return t('catPetFillerLegume');
    case 'Legume':
      return t('catPetLegume');
    case 'Thickener':
      return t('catPetThickener');
    case 'Filler':
      return t('catPetFiller');
    case 'Seasoning':
      return t('catPetSeasoning');
    case 'Synthetic Preservative':
      return t('catPetSyntheticPreservative');
    case 'Additive':
      return t('catPetAdditive');
    case 'Coloring':
      return t('catPetColoring');
    case 'Sweetener':
      return t('catPetSweetener');
    case 'Toxic Seasoning':
      return t('catPetToxicSeasoning');
    case 'Toxic Sweetener':
      return t('catPetToxicSweetener');
    case 'Fat / Filler':
      return t('catPetFatFiller');
    default:
      return category;
  }
}
