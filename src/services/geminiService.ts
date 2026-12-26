import {
  FoodCategory,
  HumanFoodItem,
  PetProfile,
  Verdict,
  getAgeStageLabel,
  getSpeciesLabel,
} from '../types/chewcheck';
import { LanguageCode, getLanguageMeta } from '../i18n/languages';
import { TranslateFn } from '../i18n/translations';

const GEMINI_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash',
] as const;

type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export type GeminiErrorKind =
  | 'not_configured'
  | 'auth'
  | 'network'
  | 'unavailable'
  | 'unreadable';

export interface GeminiError {
  kind: GeminiErrorKind;
}

export function getGeminiErrorMessage(
  error: GeminiError,
  t: TranslateFn
): string {
  switch (error.kind) {
    case 'not_configured':
      return t('aiNotConfiguredError');
    case 'auth':
      return t('aiAuthError');
    case 'network':
      return t('aiNetworkError');
    case 'unreadable':
      return t('aiUnreadableError');
    case 'unavailable':
    default:
      return t('aiUnavailableError');
  }
}

function getGeminiApiKey(): string {
  if (typeof process === 'undefined' || !process.env) return '';
  return (process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '').trim();
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

function safeParseJson<T>(raw: string): T | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

async function callGeminiJson<T>(
  parts: GeminiPart[],
  timeoutMs = 28000
): Promise<{ ok: true; data: T } | { ok: false; error: GeminiError }> {
  const key = getGeminiApiKey();
  if (!key) {
    return {
      ok: false,
      error: { kind: 'not_configured' },
    };
  }

  let sawNetworkError = false;
  let sawUnreadable = false;

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        key
      )}`;
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.15,
          },
        }),
      });

      sawNetworkError = false;

      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          error: { kind: 'auth' },
        };
      }

      if (
        res.status === 404 ||
        res.status === 429 ||
        res.status === 500 ||
        res.status === 503 ||
        !res.ok
      ) {
        sawUnreadable = false;
        continue;
      }

      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };

      const rawText =
        json.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? '')
          .join('\n')
          .trim() ?? '';

      const parsed = safeParseJson<T>(rawText);
      if (parsed) {
        return { ok: true, data: parsed };
      }
      sawUnreadable = true;
    } catch {
      sawNetworkError = true;
      sawUnreadable = false;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    ok: false,
    error: {
      kind: sawNetworkError
        ? 'network'
        : sawUnreadable
        ? 'unreadable'
        : 'unavailable',
    },
  };
}

function normalizeVerdict(v: unknown): Verdict {
  const s = String(v ?? '').toLowerCase();
  if (s.includes('avoid') || s.includes('toxic') || s.includes('danger')) return 'avoid';
  if (s.includes('caution') || s.includes('warn') || s.includes('limit')) return 'caution';
  return 'safe';
}

function normalizeCategory(c: unknown): FoodCategory {
  const s = String(c ?? '').toLowerCase();
  if (s.includes('fruit')) return 'Fruits';
  if (s.includes('veg')) return 'Vegetables';
  if (s.includes('meat') || s.includes('fish') || s.includes('protein')) return 'Meat & Fish';
  if (s.includes('dairy') || s.includes('milk') || s.includes('cheese')) return 'Dairy';
  if (s.includes('nut') || s.includes('seed')) return 'Nuts & Seeds';
  if (s.includes('season') || s.includes('spice') || s.includes('drink') || s.includes('coffee')) return 'Seasonings';
  return 'Pantry & Sweets';
}

interface RawAiFoodPayload {
  isFoodOrProduct?: boolean;
  invalidReason?: string;
  name?: string;
  shortName?: string;
  emoji?: string;
  category?: string;
  verdict?: string;
  whyItMatters?: string;
  servingAndPrepTips?: string;
  warningSigns?: string[];
  saferAlternatives?: string[];
  otherSpeciesNote?: string;
}

export type AiFoodOutcome =
  | { ok: true; valid: true; food: HumanFoodItem }
  | { ok: true; valid: false; reason: string }
  | { ok: false; error: GeminiError };

function buildPetSummary(pet: PetProfile): string {
  const allergies = pet.allergies.filter(
    (a) => a.trim().toLowerCase() !== 'none / not sure'
  );
  return [
    `Name: ${pet.name}`,
    `Species: ${getSpeciesLabel(pet.species)}`,
    `Age stage: ${getAgeStageLabel(pet.ageStage, pet.species)}`,
    `Weight: ${pet.weight} ${pet.weightUnit}`,
    pet.breed ? `Breed: ${pet.breed}` : '',
    `Allergies: ${allergies.length > 0 ? allergies.join(', ') : 'None listed'}`,
    `Health tags: ${pet.tags.length > 0 ? pet.tags.join(', ') : 'None'}`,
  ]
    .filter(Boolean)
    .join('; ');
}

function toHumanFoodItem(
  payload: RawAiFoodPayload,
  fallbackName: string,
  pet: PetProfile,
  t?: TranslateFn
): HumanFoodItem {
  const verdict = normalizeVerdict(payload.verdict);
  const name = (payload.name || fallbackName).trim();
  const shortName = (payload.shortName || name.split('(')[0]).trim().slice(0, 22);
  const rule = {
    verdict,
    whyItMatters: (payload.whyItMatters || '').trim(),
    servingAndPrepTips: (payload.servingAndPrepTips || '').trim(),
    warningSigns: Array.isArray(payload.warningSigns)
      ? payload.warningSigns.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : [],
    saferAlternatives: Array.isArray(payload.saferAlternatives)
      ? payload.saferAlternatives.map((s) => String(s).trim()).filter(Boolean).slice(0, 3)
      : [],
  };

  const otherSpeciesName =
    pet.species === 'dog'
      ? t
        ? t('cat')
        : 'cat'
      : t
      ? t('dog')
      : 'dog';
  const otherNote =
    payload.otherSpeciesNote?.trim() ||
    (t
      ? t('aiOtherSpeciesNote', { species: otherSpeciesName })
      : `Double-check specific ${otherSpeciesName} sensitivities with your veterinarian.`);

  const otherRule = {
    ...rule,
    whyItMatters: rule.whyItMatters
      ? `${rule.whyItMatters} (${otherNote})`
      : otherNote,
  };

  return {
    id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    shortName: shortName || name,
    emoji: (payload.emoji || '🍽️').trim().slice(0, 4),
    category: normalizeCategory(payload.category),
    keywords: [name.toLowerCase(), fallbackName.toLowerCase()].filter(Boolean),
    dog: pet.species === 'dog' ? rule : otherRule,
    cat: pet.species === 'cat' ? rule : otherRule,
  };
}

/**
 * Analyzes a camera/gallery photo of a human food, drink, or packaged snack/chocolate product
 * for the user's active pet.
 */
export async function analyzeFoodImageWithAI(params: {
  base64: string;
  mimeType?: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
}): Promise<AiFoodOutcome> {
  const langMeta = getLanguageMeta(params.language);
  const otherSpecies = params.pet.species === 'dog' ? 'cat' : 'dog';
  const prompt = `You are a veterinary toxicology reference assistant for ChewCheck.
Examine the attached image carefully.
Pet profile: ${buildPetSummary(params.pet)}.
Target response language: ${langMeta.englishName} (${langMeta.code}).

Instructions:
1. Determine if the photo clearly shows a real human food, drink, fruit, vegetable, dish, snack, candy, chocolate, or packaged food/beverage product (including global/Turkish brands like Ülker Çikolata, Eti, Nutella, Oreo, Lay's, etc.).
2. If the image is NOT a food/drink/packaged food product (for example: a car, chair, laptop, keyboard, wall, person/selfie, animal alone, shoe, scenery, document, or unreadable/blurry mess), return:
   {"isFoodOrProduct": false, "invalidReason": "<friendly 1-sentence warning in ${langMeta.englishName} explaining this does not look like a food or drink product>"}
3. If it IS a food, drink, or packaged food product:
   - Identify the exact brand/product or food name.
   - Consider its actual ingredients (cocoa/theobromine, caffeine, xylitol, sugar, dairy/lactose, onion/garlic seasoning, nuts, salt, fat, etc.) AND the pet's species, age stage, weight, breed, allergies, and health tags.
   - Return strict JSON with ALL text written in ${langMeta.englishName}:
{
  "isFoodOrProduct": true,
  "name": "<product or food name>",
  "shortName": "<short 1-2 word name>",
  "emoji": "<single food emoji>",
  "category": "Fruits" | "Vegetables" | "Meat & Fish" | "Dairy" | "Nuts & Seeds" | "Seasonings" | "Pantry & Sweets",
  "verdict": "safe" | "caution" | "avoid",
  "whyItMatters": "<concise 2-3 sentence explanation tailored to this ${getSpeciesLabel(params.pet.species)} (${params.pet.weight} ${params.pet.weightUnit})>",
  "servingAndPrepTips": "<concise 1-2 sentence safety & prep guidance>",
  "warningSigns": ["<symptom 1>", "<symptom 2>", "<symptom 3>"],
  "saferAlternatives": ["<pet-safe alternative 1>", "<pet-safe alternative 2>"],
  "otherSpeciesNote": "<brief 1-sentence reminder in ${langMeta.englishName} to verify ${otherSpecies}-specific sensitivities with a vet>"
}`;

  const res = await callGeminiJson<RawAiFoodPayload>([
    { text: prompt },
    {
      inlineData: {
        mimeType: params.mimeType || 'image/jpeg',
        data: params.base64,
      },
    },
  ]);

  if (!res.ok) return res;
  if (res.data.isFoodOrProduct === false) {
    return {
      ok: true,
      valid: false,
      reason:
        res.data.invalidReason?.trim() ||
        (params.t
          ? params.t('invalidPhotoGeneric')
          : 'This photo does not appear to show a food, drink, or packaged snack.'),
    };
  }

  return {
    ok: true,
    valid: true,
    food: toHumanFoodItem(
      res.data,
      params.t ? params.t('humanFoodLabel') : 'Scanned Food Item',
      params.pet,
      params.t
    ),
  };
}

interface RawAiLabelPayload {
  isPetFoodLabel?: boolean;
  invalidReason?: string;
  productName?: string;
  ingredientsText?: string;
}

export type AiLabelOutcome =
  | { ok: true; valid: true; productName: string; ingredientsText: string }
  | { ok: true; valid: false; reason: string }
  | { ok: false; error: GeminiError };

/**
 * Extracts readable ingredients from a pet food / treat label image via Gemini Vision.
 */
export async function analyzeLabelImageWithAI(params: {
  base64: string;
  mimeType?: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
}): Promise<AiLabelOutcome> {
  const langMeta = getLanguageMeta(params.language);
  const prompt = `You are a pet food ingredient OCR & label reader for ChewCheck.
Examine the attached image carefully.
Target response language for error messages and default product name: ${langMeta.englishName} (${langMeta.code}).

Instructions:
1. Check if the image contains a readable ingredient list / composition panel from a pet food bag, can, pouch, treat, or food label.
2. If the image does NOT show a readable ingredients list (e.g. only front branding with no ingredients, a random room/object/selfie, a pet, or unreadable blurry text), return:
   {"isPetFoodLabel": false, "invalidReason": "<friendly 1-sentence message in ${langMeta.englishName} asking for a clear close-up photo of the Ingredients list>"}
3. If it DOES show a readable ingredient list, extract:
   - "productName": visible brand/product name if shown, otherwise a short label name in ${langMeta.englishName}
   - "ingredientsText": exact comma-separated English ingredient names (translate clearly into common English ingredient terms if the label is in another language so our scoring engine matches allergens like Chicken, Beef, Grain/Wheat, Dairy, Fish, Soy, Corn accurately).
Return strict JSON:
{
  "isPetFoodLabel": true,
  "productName": "<name>",
  "ingredientsText": "<ingredient 1, ingredient 2, ...>"
}`;

  const res = await callGeminiJson<RawAiLabelPayload>([
    { text: prompt },
    {
      inlineData: {
        mimeType: params.mimeType || 'image/jpeg',
        data: params.base64,
      },
    },
  ]);

  if (!res.ok) return res;
  if (
    res.data.isPetFoodLabel === false ||
    !res.data.ingredientsText ||
    res.data.ingredientsText.trim().length < 3
  ) {
    return {
      ok: true,
      valid: false,
      reason:
        res.data.invalidReason?.trim() ||
        (params.t
          ? params.t('invalidLabelGeneric')
          : 'Could not read an ingredient list in this photo.'),
    };
  }

  return {
    ok: true,
    valid: true,
    productName: (
      res.data.productName ||
      (params.t ? params.t('labelDefaultProductName') : 'Scanned Pet Food Label')
    ).trim(),
    ingredientsText: res.data.ingredientsText.trim(),
  };
}

/**
 * Analyzes a text search query (human food, brand snack, dish, or pet food ingredient)
 * when not found in the local offline database.
 */
export async function analyzeFoodTextWithAI(params: {
  query: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
}): Promise<AiFoodOutcome> {
  const cleanQuery = params.query.trim();
  const langMeta = getLanguageMeta(params.language);
  const otherSpecies = params.pet.species === 'dog' ? 'cat' : 'dog';

  const prompt = `You are a veterinary toxicology and pet nutrition assistant for ChewCheck.
User searched: "${cleanQuery}"
Pet profile: ${buildPetSummary(params.pet)}.
Target response language: ${langMeta.englishName} (${langMeta.code}).

Instructions:
1. Determine if "${cleanQuery}" is a real human food, beverage, snack, packaged food brand (e.g. Ülker Çikolata, Nutella, Oreo, Lahmacun, Baklava, Sushi), spice/seasoning, plant, or pet food ingredient.
2. If it is gibberish (e.g. "asdasd", "12345", "qwerty"), profanity, a non-food object (e.g. "car", "araba lastiği", "iphone", "table", "chair", "shoes"), or nonsensical/unrelated text, return:
   {"isFoodOrProduct": false, "invalidReason": "<friendly 1-sentence warning in ${langMeta.englishName} asking to enter a real food, drink, or pet ingredient>"}
3. Otherwise return strict JSON with ALL text written in ${langMeta.englishName}:
{
  "isFoodOrProduct": true,
  "name": "<clean food/product/ingredient name>",
  "shortName": "<short 1-2 word name>",
  "emoji": "<single food emoji>",
  "category": "Fruits" | "Vegetables" | "Meat & Fish" | "Dairy" | "Nuts & Seeds" | "Seasonings" | "Pantry & Sweets",
  "verdict": "safe" | "caution" | "avoid",
  "whyItMatters": "<concise 2-3 sentence explanation tailored to this ${getSpeciesLabel(params.pet.species)} (${params.pet.weight} ${params.pet.weightUnit}) and its allergies>",
  "servingAndPrepTips": "<concise 1-2 sentence safety & prep guidance>",
  "warningSigns": ["<symptom 1>", "<symptom 2>", "<symptom 3>"],
  "saferAlternatives": ["<pet-safe alternative 1>", "<pet-safe alternative 2>"],
  "otherSpeciesNote": "<brief 1-sentence reminder in ${langMeta.englishName} to verify ${otherSpecies}-specific sensitivities with a vet>"
}`;

  const res = await callGeminiJson<RawAiFoodPayload>([{ text: prompt }]);
  if (!res.ok) return res;
  if (res.data.isFoodOrProduct === false) {
    return {
      ok: true,
      valid: false,
      reason:
        res.data.invalidReason?.trim() ||
        (params.t
          ? params.t('invalidSearchTitle')
          : 'Please enter a valid food, drink, snack, or pet food ingredient.'),
    };
  }

  return {
    ok: true,
    valid: true,
    food: toHumanFoodItem(res.data, cleanQuery, params.pet, params.t),
  };
}
