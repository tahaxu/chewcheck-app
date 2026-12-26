export type PetSpecies = 'dog' | 'cat';

export type AgeStage = 'puppy_kitten' | 'adult' | 'senior';

export type WeightUnit = 'lbs' | 'kg';

export type OptionalHealthTag =
  | 'Sensitive Stomach'
  | 'Weight Control'
  | 'Senior / Kidney Care';

export type Verdict = 'safe' | 'caution' | 'avoid';

export type FoodCategory =
  | 'Fruits'
  | 'Vegetables'
  | 'Meat & Fish'
  | 'Dairy'
  | 'Nuts & Seeds'
  | 'Seasonings'
  | 'Pantry & Sweets';

export type BrowseCategory = Exclude<FoodCategory, 'Pantry & Sweets'>;

export type ProPlan = 'weekly' | 'yearly';

export interface PetProfile {
  id: string;
  name: string;
  species: PetSpecies;
  ageStage: AgeStage;
  weight: number;
  weightUnit: WeightUnit;
  breed?: string;
  allergies: string[];
  tags: OptionalHealthTag[];
  createdAt: number;
}

export interface FoodRule {
  verdict: Verdict;
  whyItMatters: string;
  servingAndPrepTips: string;
  warningSigns: string[];
  saferAlternatives: string[];
}

export interface HumanFoodItem {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  category: FoodCategory;
  keywords: string[];
  dog: FoodRule;
  cat: FoodRule;
}

export interface PetIngredientItem {
  id: string;
  name: string;
  category: string;
  verdict: Verdict;
  scoreImpact: number;
  allergenTags: string[];
  keywords: string[];
  whyItMatters: string;
  servingAndPrepTips: string;
  warningSigns: string[];
  saferAlternatives: string[];
}

export interface LabelAnalysisMatch {
  rawName: string;
  matchedIngredient?: PetIngredientItem;
  verdict: Verdict;
  allergenMatch?: string;
  note: string;
}

export interface LabelAnalysisResult {
  id: string;
  productName: string;
  rawText: string;
  score: number;
  verdict: Verdict;
  summary: string;
  allergenAlerts: { allergen: string; ingredients: string[] }[];
  ingredients: LabelAnalysisMatch[];
  petId: string;
  petName: string;
  createdAt: number;
}

export const FREE_FOOD_CHECK_LIMIT = 3;
export const FREE_SEARCH_LIMIT = 5;

export interface CheckHistoryItem {
  id: string;
  kind: 'human_food' | 'pet_ingredient' | 'pet_label';
  itemId: string;
  title: string;
  subtitle: string;
  emoji?: string;
  verdict: Verdict;
  score?: number;
  petId: string;
  petName: string;
  checkedAt: number;
  photoUri?: string;
  source?: 'LOCAL REFERENCE' | 'QUICK CHECK' | 'LABEL SCAN' | 'AI ANALYSIS';
  labelResult?: LabelAnalysisResult;
  aiFood?: HumanFoodItem;
}

export const COMMON_ALLERGIES = [
  'Chicken',
  'Beef',
  'Grain / Wheat',
  'Dairy',
  'Fish',
  'Soy',
  'Corn',
  'None / Not Sure',
] as const;

export const OPTIONAL_HEALTH_TAGS: OptionalHealthTag[] = [
  'Sensitive Stomach',
  'Weight Control',
  'Senior / Kidney Care',
];

export const BROWSE_CATEGORIES: BrowseCategory[] = [
  'Fruits',
  'Vegetables',
  'Meat & Fish',
  'Dairy',
  'Nuts & Seeds',
  'Seasonings',
];

export function getSpeciesEmoji(species: PetSpecies): string {
  return species === 'dog' ? '🐶' : '🐱';
}

export function getSpeciesLabel(species: PetSpecies): string {
  return species === 'dog' ? 'Dog' : 'Cat';
}

export function getAgeStageLabel(stage: AgeStage, species: PetSpecies): string {
  if (stage === 'puppy_kitten') return species === 'dog' ? 'Puppy' : 'Kitten';
  if (stage === 'senior') return 'Senior';
  return 'Adult';
}

export function convertWeight(
  value: number,
  from: WeightUnit,
  to: WeightUnit
): number {
  if (from === to || !Number.isFinite(value)) return value;
  const converted = from === 'lbs' ? value * 0.45359237 : value / 0.45359237;
  return Math.round(converted * 10) / 10;
}

export function formatWeight(weight: number, unit: WeightUnit): string {
  const rounded = Number.isInteger(weight)
    ? String(weight)
    : weight.toFixed(1).replace(/\.0$/, '');
  return `${rounded} ${unit}`;
}
