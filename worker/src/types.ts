export interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  GEMINI_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
  AI_RATE_LIMIT_MAX?: string;
  AI_RATE_LIMIT_WINDOW_MS?: string;
  REQUIRE_REVENUECAT?: string;
  REVENUECAT_SECRET_API_KEY?: string;
  RATE_LIMITER?: RateLimitBinding;
}

export const SUPPORTED_LANGUAGES = {
  en: 'English',
  tr: 'Turkish',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  nl: 'Dutch',
  sv: 'Swedish',
  da: 'Danish',
  no: 'Norwegian (Bokmål)',
  fi: 'Finnish',
  ja: 'Japanese',
  ko: 'Korean',
} as const;

export type LanguageCode = keyof typeof SUPPORTED_LANGUAGES;
export type AnalyzeMode = 'human_food' | 'food_label';
export type InputType = 'image' | 'text';
export type AllowedMimeType = 'image/jpeg' | 'image/png' | 'image/webp';
export type PetSpecies = 'dog' | 'cat';
export type AgeStage = 'puppy_kitten' | 'adult' | 'senior';
export type WeightRange =
  | 'under_5kg'
  | '5_to_12kg'
  | '12_to_25kg'
  | '25_to_40kg'
  | 'over_40kg';
export type FoodCategory =
  | 'Fruits'
  | 'Vegetables'
  | 'Meat & Fish'
  | 'Dairy'
  | 'Nuts & Seeds'
  | 'Seasonings'
  | 'Pantry & Sweets';
export type Verdict = 'safe' | 'caution' | 'avoid';

export interface PetContext {
  species: PetSpecies;
  ageStage: AgeStage;
  weightRange: WeightRange;
  allergies: string[];
  healthTags: string[];
}

export type AnalyzeRequest =
  | {
      mode: 'human_food';
      inputType: 'image';
      imageBase64: string;
      mimeType: AllowedMimeType;
      language: LanguageCode;
      pet: PetContext;
    }
  | {
      mode: 'human_food';
      inputType: 'text';
      query: string;
      language: LanguageCode;
      pet: PetContext;
    }
  | {
      mode: 'food_label';
      inputType: 'image';
      imageBase64: string;
      mimeType: AllowedMimeType;
      language: LanguageCode;
      pet: PetContext;
    };

export interface HumanFoodResultData {
  name: string;
  shortName: string;
  emoji: string;
  category: FoodCategory;
  verdict: Verdict;
  whyItMatters: string;
  servingAndPrepTips: string;
  warningSigns: string[];
  saferAlternatives: string[];
  otherSpeciesNote: string;
}

export interface FoodLabelResultData {
  productName: string;
  ingredientsText: string;
}

export type AnalyzeResponse =
  | {
      status: 'OK';
      mode: 'human_food';
      data: HumanFoodResultData;
    }
  | {
      status: 'OK';
      mode: 'food_label';
      data: FoodLabelResultData;
    }
  | {
      status: 'UNCLEAR';
      reason: string;
    };

export interface ErrorResponseBody {
  status: 'ERROR';
  code: string;
  message: string;
}
