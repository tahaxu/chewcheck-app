import {
  AgeStage,
  AllowedMimeType,
  AnalyzeMode,
  AnalyzeRequest,
  LanguageCode,
  PetContext,
  PetSpecies,
  SUPPORTED_LANGUAGES,
  WeightRange,
} from './types';

export const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB hard cap for JSON payload
export const MAX_IMAGE_BYTES = 1_400_000; // ~1.4 MB max decoded image size
export const MAX_QUERY_LENGTH = 80;
export const MIN_QUERY_LENGTH = 2;
export const MAX_ALLERGIES = 10;
export const MAX_HEALTH_TAGS = 5;
export const MAX_TAG_LENGTH = 40;

const ALLOWED_MODES = new Set<AnalyzeMode>(['human_food', 'food_label']);
const ALLOWED_MIMES = new Set<AllowedMimeType>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const ALLOWED_SPECIES = new Set<PetSpecies>(['dog', 'cat']);
const ALLOWED_AGE_STAGES = new Set<AgeStage>([
  'puppy_kitten',
  'adult',
  'senior',
]);
const ALLOWED_WEIGHT_RANGES = new Set<WeightRange>([
  'under_5kg',
  '5_to_12kg',
  '12_to_25kg',
  '25_to_40kg',
  'over_40kg',
]);
const ALLOWED_TOP_KEYS = new Set([
  'mode',
  'inputType',
  'imageBase64',
  'mimeType',
  'query',
  'language',
  'pet',
]);
const ALLOWED_PET_KEYS = new Set([
  'species',
  'ageStage',
  'weightRange',
  'allergies',
  'healthTags',
]);

const BASE64_REGEX = /^[A-Za-z0-9+/=]+$/;

export function sanitizeShortText(value: string, maxLen: number): string {
  return value
    // Remove ASCII control characters and zero-width characters.
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeStringList(
  value: unknown,
  maxItems: number,
  fieldName: string
): { ok: true; list: string[] } | { ok: false; error: string } {
  if (value === undefined) return { ok: true, list: [] };
  if (!Array.isArray(value)) {
    return { ok: false, error: `${fieldName} must be an array of strings.` };
  }
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') {
      return { ok: false, error: `${fieldName} entries must be strings.` };
    }
    const clean = sanitizeShortText(item, MAX_TAG_LENGTH);
    if (clean.length > 0 && clean.toLowerCase() !== 'none / not sure') {
      out.push(clean);
    }
    if (out.length >= maxItems) break;
  }
  return { ok: true, list: out };
}

export async function readJsonBodyWithLimit(
  request: Request
): Promise<
  | { ok: true; body: unknown }
  | { ok: false; status: 400 | 413; code: string; message: string }
> {
  const declaredLen = request.headers.get('content-length');
  if (declaredLen !== null) {
    const parsedLen = Number(declaredLen);
    if (Number.isFinite(parsedLen) && parsedLen > MAX_BODY_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the maximum allowed size.',
      };
    }
  }

  if (!request.body) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_BODY',
      message: 'Request body is required.',
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return {
          ok: false,
          status: 413,
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request payload exceeds the maximum allowed size.',
        };
      }
      chunks.push(value);
    }
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'BODY_READ_ERROR',
      message: 'Could not read request body.',
    };
  }

  if (totalBytes === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_BODY',
      message: 'Request body is empty.',
    };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(combined);
    return { ok: true, body: JSON.parse(text) as unknown };
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    };
  }
}

function estimateBase64Bytes(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export function validateAnalyzeRequest(
  raw: unknown
): { ok: true; value: AnalyzeRequest } | { ok: false; message: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, message: 'Payload must be a JSON object.' };
  }

  // Strictly reject unexpected fields (including free-form prompt/systemPrompt overrides).
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_TOP_KEYS.has(key)) {
      return { ok: false, message: `Unsupported field: ${key}.` };
    }
  }

  const mode = raw.mode;
  if (typeof mode !== 'string' || !ALLOWED_MODES.has(mode as AnalyzeMode)) {
    return {
      ok: false,
      message: 'mode must be either "human_food" or "food_label".',
    };
  }

  const inputType = raw.inputType;
  if (inputType !== 'image' && inputType !== 'text') {
    return {
      ok: false,
      message: 'inputType must be either "image" or "text".',
    };
  }

  if (mode === 'food_label' && inputType !== 'image') {
    return {
      ok: false,
      message: 'food_label mode requires inputType "image".',
    };
  }

  const rawLang = raw.language ?? 'en';
  if (
    typeof rawLang !== 'string' ||
    !Object.prototype.hasOwnProperty.call(SUPPORTED_LANGUAGES, rawLang)
  ) {
    return { ok: false, message: 'Unsupported language code.' };
  }
  const language = rawLang as LanguageCode;

  if (!isPlainObject(raw.pet)) {
    return { ok: false, message: 'pet context object is required.' };
  }
  for (const key of Object.keys(raw.pet)) {
    if (!ALLOWED_PET_KEYS.has(key)) {
      return { ok: false, message: `Unsupported pet field: ${key}.` };
    }
  }

  const species = raw.pet.species;
  if (typeof species !== 'string' || !ALLOWED_SPECIES.has(species as PetSpecies)) {
    return { ok: false, message: 'pet.species must be "dog" or "cat".' };
  }

  const ageStage = raw.pet.ageStage;
  if (
    typeof ageStage !== 'string' ||
    !ALLOWED_AGE_STAGES.has(ageStage as AgeStage)
  ) {
    return {
      ok: false,
      message: 'pet.ageStage must be "puppy_kitten", "adult", or "senior".',
    };
  }

  const weightRange = raw.pet.weightRange;
  if (
    typeof weightRange !== 'string' ||
    !ALLOWED_WEIGHT_RANGES.has(weightRange as WeightRange)
  ) {
    return { ok: false, message: 'Invalid pet.weightRange value.' };
  }

  const allergiesRes = sanitizeStringList(
    raw.pet.allergies,
    MAX_ALLERGIES,
    'pet.allergies'
  );
  if (!allergiesRes.ok) return { ok: false, message: allergiesRes.error };

  const tagsRes = sanitizeStringList(
    raw.pet.healthTags,
    MAX_HEALTH_TAGS,
    'pet.healthTags'
  );
  if (!tagsRes.ok) return { ok: false, message: tagsRes.error };

  const pet: PetContext = {
    species: species as PetSpecies,
    ageStage: ageStage as AgeStage,
    weightRange: weightRange as WeightRange,
    allergies: allergiesRes.list,
    healthTags: tagsRes.list,
  };

  if (inputType === 'text') {
    if (raw.imageBase64 !== undefined || raw.mimeType !== undefined) {
      return {
        ok: false,
        message: 'Image fields are not allowed for text requests.',
      };
    }
    if (typeof raw.query !== 'string') {
      return { ok: false, message: 'query must be a string.' };
    }
    const cleanQuery = sanitizeShortText(raw.query, MAX_QUERY_LENGTH);
    if (cleanQuery.length < MIN_QUERY_LENGTH) {
      return {
        ok: false,
        message: `query must be between ${MIN_QUERY_LENGTH} and ${MAX_QUERY_LENGTH} characters.`,
      };
    }
    return {
      ok: true,
      value: {
        mode: 'human_food',
        inputType: 'text',
        query: cleanQuery,
        language,
        pet,
      },
    };
  }

  // Image request validation
  if (raw.query !== undefined) {
    return {
      ok: false,
      message: 'query is not allowed for image requests.',
    };
  }
  const mimeType = raw.mimeType ?? 'image/jpeg';
  if (
    typeof mimeType !== 'string' ||
    !ALLOWED_MIMES.has(mimeType as AllowedMimeType)
  ) {
    return {
      ok: false,
      message: 'mimeType must be image/jpeg, image/png, or image/webp.',
    };
  }
  if (typeof raw.imageBase64 !== 'string') {
    return { ok: false, message: 'imageBase64 must be a base64 string.' };
  }
  const stripped = raw.imageBase64
    .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
    .replace(/\s+/g, '');
  if (stripped.length < 32 || !BASE64_REGEX.test(stripped)) {
    return { ok: false, message: 'imageBase64 is not valid base64 image data.' };
  }
  if (estimateBase64Bytes(stripped) > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      message: 'Image exceeds maximum allowed size after compression.',
    };
  }

  if (mode === 'food_label') {
    return {
      ok: true,
      value: {
        mode: 'food_label',
        inputType: 'image',
        imageBase64: stripped,
        mimeType: mimeType as AllowedMimeType,
        language,
        pet,
      },
    };
  }

  return {
    ok: true,
    value: {
      mode: 'human_food',
      inputType: 'image',
      imageBase64: stripped,
      mimeType: mimeType as AllowedMimeType,
      language,
      pet,
    },
  };
}
