import {
  FoodCategory,
  HumanFoodItem,
  PetProfile,
  Verdict,
  convertWeight,
} from '../types/chewcheck';
import { LanguageCode } from '../i18n/languages';
import { TranslateFn } from '../i18n/translations';

export type GeminiErrorKind =
  | 'not_configured'
  | 'auth'
  | 'network'
  | 'unavailable'
  | 'unreadable'
  | 'rate_limited'
  | 'payload_too_large'
  | 'aborted';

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
    case 'rate_limited':
      return t('aiRateLimitError');
    case 'payload_too_large':
      return t('aiPayloadTooLargeError');
    case 'unreadable':
      return t('aiUnreadableError');
    case 'aborted':
      return t('aiUnavailableError');
    case 'unavailable':
    default:
      return t('aiUnavailableError');
  }
}

export function getAiProxyUrl(): string {
  if (typeof process === 'undefined' || !process.env) return '';
  const raw = (process.env.EXPO_PUBLIC_AI_PROXY_URL ?? '').trim();
  if (!raw) return '';
  if (!/^https?:\/\//i.test(raw)) return '';
  return raw;
}

export function isAiProxyConfigured(): boolean {
  return Boolean(getAiProxyUrl());
}

type WeightRange =
  | 'under_5kg'
  | '5_to_12kg'
  | '12_to_25kg'
  | '25_to_40kg'
  | 'over_40kg';

function getWeightRange(pet: PetProfile): WeightRange {
  const kg = convertWeight(pet.weight, pet.weightUnit, 'kg');
  if (kg < 5) return 'under_5kg';
  if (kg < 12) return '5_to_12kg';
  if (kg < 25) return '12_to_25kg';
  if (kg < 40) return '25_to_40kg';
  return 'over_40kg';
}

function buildPetContextPayload(pet: PetProfile) {
  const allergies = pet.allergies
    .map((a) => a.trim())
    .filter((a) => a.length > 0 && a.toLowerCase() !== 'none / not sure')
    .slice(0, 10)
    .map((a) => a.slice(0, 40));

  const healthTags = pet.tags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 5)
    .map((tag) => tag.slice(0, 40));

  return {
    species: pet.species,
    ageStage: pet.ageStage,
    weightRange: getWeightRange(pet),
    allergies,
    healthTags,
  };
}

interface ProxyHumanFoodData {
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

interface ProxyFoodLabelData {
  productName?: string;
  ingredientsText?: string;
}

type ProxyResponseBody =
  | { status: 'OK'; mode: 'human_food'; data: ProxyHumanFoodData }
  | { status: 'OK'; mode: 'food_label'; data: ProxyFoodLabelData }
  | { status: 'UNCLEAR'; reason?: string }
  | { status: 'ERROR'; code?: string; message?: string };

const REQUEST_TIMEOUT_MS = 28_000;

async function postToAiProxy(
  payload: Record<string, unknown>,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<
  | { ok: true; body: ProxyResponseBody }
  | { ok: false; error: GeminiError }
> {
  const proxyUrl = getAiProxyUrl();
  if (!proxyUrl) {
    return {
      ok: false,
      error: { kind: 'not_configured' },
    };
  }

  const controller = new AbortController();
  let timedOut = false;
  let externallyAborted = false;

  const onExternalAbort = () => {
    externallyAborted = true;
    controller.abort();
  };

  if (options?.signal) {
    if (options.signal.aborted) {
      return { ok: false, error: { kind: 'aborted' } };
    }
    options.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options?.timeoutMs ?? REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 401 || res.status === 403) {
      return { ok: false, error: { kind: 'auth' } };
    }
    if (res.status === 413) {
      return { ok: false, error: { kind: 'payload_too_large' } };
    }
    if (res.status === 429) {
      return { ok: false, error: { kind: 'rate_limited' } };
    }
    if (res.status >= 500 || !res.ok) {
      return { ok: false, error: { kind: 'unavailable' } };
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      return { ok: false, error: { kind: 'unreadable' } };
    }

    if (!json || typeof json !== 'object' || Array.isArray(json)) {
      return { ok: false, error: { kind: 'unreadable' } };
    }

    const body = json as ProxyResponseBody;
    if (body.status !== 'OK' && body.status !== 'UNCLEAR') {
      return { ok: false, error: { kind: 'unreadable' } };
    }

    return { ok: true, body };
  } catch {
    if (externallyAborted) {
      return { ok: false, error: { kind: 'aborted' } };
    }
    if (timedOut) {
      return { ok: false, error: { kind: 'network' } };
    }
    return { ok: false, error: { kind: 'network' } };
  } finally {
    clearTimeout(timer);
    if (options?.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function normalizeVerdict(v: unknown): Verdict {
  const s = String(v ?? '').toLowerCase();
  if (s === 'avoid' || s.includes('toxic') || s.includes('danger')) return 'avoid';
  if (s === 'caution' || s.includes('warn') || s.includes('limit')) return 'caution';
  return 'safe';
}

function normalizeCategory(c: unknown): FoodCategory {
  const s = String(c ?? '').toLowerCase();
  if (s.includes('fruit')) return 'Fruits';
  if (s.includes('veg')) return 'Vegetables';
  if (s.includes('meat') || s.includes('fish') || s.includes('protein')) {
    return 'Meat & Fish';
  }
  if (s.includes('dairy') || s.includes('milk') || s.includes('cheese')) {
    return 'Dairy';
  }
  if (s.includes('nut') || s.includes('seed')) return 'Nuts & Seeds';
  if (
    s.includes('season') ||
    s.includes('spice') ||
    s.includes('drink') ||
    s.includes('coffee')
  ) {
    return 'Seasonings';
  }
  return 'Pantry & Sweets';
}

export type AiFoodOutcome =
  | { ok: true; valid: true; food: HumanFoodItem }
  | { ok: true; valid: false; reason: string }
  | { ok: false; error: GeminiError };

function toHumanFoodItem(
  payload: ProxyHumanFoodData,
  fallbackName: string,
  pet: PetProfile,
  t?: TranslateFn
): HumanFoodItem {
  const verdict = normalizeVerdict(payload.verdict);
  const name = (payload.name || fallbackName).trim();
  const shortName = (payload.shortName || name.split('(')[0])
    .trim()
    .slice(0, 22);
  const rule = {
    verdict,
    whyItMatters: (payload.whyItMatters || '').trim(),
    servingAndPrepTips: (payload.servingAndPrepTips || '').trim(),
    warningSigns: Array.isArray(payload.warningSigns)
      ? payload.warningSigns
          .map((s) => String(s).trim())
          .filter(Boolean)
          .slice(0, 5)
      : [],
    saferAlternatives: Array.isArray(payload.saferAlternatives)
      ? payload.saferAlternatives
          .map((s) => String(s).trim())
          .filter(Boolean)
          .slice(0, 3)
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
    emoji: (payload.emoji || '🍽️').trim().slice(0, 8),
    category: normalizeCategory(payload.category),
    keywords: [name.toLowerCase(), fallbackName.toLowerCase()].filter(Boolean),
    dog: pet.species === 'dog' ? rule : otherRule,
    cat: pet.species === 'cat' ? rule : otherRule,
  };
}

/**
 * Sends a compressed food/product photo to the ChewCheck Cloudflare Worker proxy.
 * Zero secret keys or system prompts live in the mobile client.
 */
export async function analyzeFoodImageWithAI(params: {
  base64: string;
  mimeType?: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
  signal?: AbortSignal;
}): Promise<AiFoodOutcome> {
  const mimeType =
    params.mimeType === 'image/png' || params.mimeType === 'image/webp'
      ? params.mimeType
      : 'image/jpeg';

  const res = await postToAiProxy(
    {
      mode: 'human_food',
      inputType: 'image',
      imageBase64: params.base64,
      mimeType,
      language: params.language,
      pet: buildPetContextPayload(params.pet),
    },
    { signal: params.signal }
  );

  if (!res.ok) return res;
  if (res.body.status === 'UNCLEAR') {
    return {
      ok: true,
      valid: false,
      reason:
        res.body.reason?.trim() ||
        (params.t
          ? params.t('invalidPhotoGeneric')
          : 'This photo does not appear to show a clear food or drink product.'),
    };
  }
  if (res.body.status !== 'OK' || res.body.mode !== 'human_food') {
    return { ok: false, error: { kind: 'unreadable' } };
  }

  return {
    ok: true,
    valid: true,
    food: toHumanFoodItem(
      res.body.data,
      params.t ? params.t('humanFoodLabel') : 'Scanned Food Item',
      params.pet,
      params.t
    ),
  };
}

export type AiLabelOutcome =
  | { ok: true; valid: true; productName: string; ingredientsText: string }
  | { ok: true; valid: false; reason: string }
  | { ok: false; error: GeminiError };

/**
 * Sends a compressed pet food ingredient label photo to the ChewCheck Cloudflare Worker proxy.
 */
export async function analyzeLabelImageWithAI(params: {
  base64: string;
  mimeType?: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
  signal?: AbortSignal;
}): Promise<AiLabelOutcome> {
  const mimeType =
    params.mimeType === 'image/png' || params.mimeType === 'image/webp'
      ? params.mimeType
      : 'image/jpeg';

  const res = await postToAiProxy(
    {
      mode: 'food_label',
      inputType: 'image',
      imageBase64: params.base64,
      mimeType,
      language: params.language,
      pet: buildPetContextPayload(params.pet),
    },
    { signal: params.signal }
  );

  if (!res.ok) return res;
  if (res.body.status === 'UNCLEAR') {
    return {
      ok: true,
      valid: false,
      reason:
        res.body.reason?.trim() ||
        (params.t
          ? params.t('invalidLabelGeneric')
          : 'Could not read an ingredient list in this photo.'),
    };
  }
  if (res.body.status !== 'OK' || res.body.mode !== 'food_label') {
    return { ok: false, error: { kind: 'unreadable' } };
  }

  const ingredientsText = res.body.data.ingredientsText?.trim() ?? '';
  if (ingredientsText.length < 3) {
    return {
      ok: true,
      valid: false,
      reason: params.t
        ? params.t('invalidLabelGeneric')
        : 'Could not read an ingredient list in this photo.',
    };
  }

  return {
    ok: true,
    valid: true,
    productName:
      res.body.data.productName?.trim() ||
      (params.t ? params.t('labelDefaultProductName') : 'Scanned Pet Food Label'),
    ingredientsText,
  };
}

/**
 * Sends a short food search query to the ChewCheck Cloudflare Worker proxy
 * when the item is not found in the local offline database.
 */
export async function analyzeFoodTextWithAI(params: {
  query: string;
  pet: PetProfile;
  language: LanguageCode;
  t?: TranslateFn;
  signal?: AbortSignal;
}): Promise<AiFoodOutcome> {
  const cleanQuery = params.query.trim().slice(0, 80);

  const res = await postToAiProxy(
    {
      mode: 'human_food',
      inputType: 'text',
      query: cleanQuery,
      language: params.language,
      pet: buildPetContextPayload(params.pet),
    },
    { signal: params.signal }
  );

  if (!res.ok) return res;
  if (res.body.status === 'UNCLEAR') {
    return {
      ok: true,
      valid: false,
      reason:
        res.body.reason?.trim() ||
        (params.t
          ? params.t('invalidSearchTitle')
          : 'Please enter a valid food, drink, snack, or pet food ingredient.'),
    };
  }
  if (res.body.status !== 'OK' || res.body.mode !== 'human_food') {
    return { ok: false, error: { kind: 'unreadable' } };
  }

  return {
    ok: true,
    valid: true,
    food: toHumanFoodItem(res.body.data, cleanQuery, params.pet, params.t),
  };
}
