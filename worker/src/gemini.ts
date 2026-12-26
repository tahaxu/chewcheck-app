import {
  AnalyzeRequest,
  AnalyzeResponse,
  Env,
  FoodCategory,
  FoodLabelResultData,
  HumanFoodResultData,
  Verdict,
} from './types';
import { buildSystemPrompt, buildUserContentText } from './prompts';

const GEMINI_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash',
] as const;

const MODEL_TIMEOUT_MS = 20_000;

const VALID_CATEGORIES = new Set<FoodCategory>([
  'Fruits',
  'Vegetables',
  'Meat & Fish',
  'Dairy',
  'Nuts & Seeds',
  'Seasonings',
  'Pantry & Sweets',
]);

const VALID_VERDICTS = new Set<Verdict>(['safe', 'caution', 'avoid']);

const DEFAULT_UNCLEAR_REASON =
  'The image or query is unclear. Please try a sharper photo or a specific food name.';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeParseJson(raw: string): unknown | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as unknown;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as unknown;
    } catch {
      return null;
    }
  }
}

function asNonEmptyString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function asStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeValidatedResponse(
  raw: unknown,
  req: AnalyzeRequest
): AnalyzeResponse | null {
  if (!isPlainObject(raw)) return null;

  const status = typeof raw.status === 'string' ? raw.status.toUpperCase() : '';
  if (status === 'UNCLEAR') {
    return {
      status: 'UNCLEAR',
      reason: asNonEmptyString(raw.reason, 280) ?? DEFAULT_UNCLEAR_REASON,
    };
  }

  if (status !== 'OK') {
    // Reject unexpected statuses rather than passing unverified output through.
    return null;
  }

  if (req.mode === 'food_label') {
    const ingredientsText = asNonEmptyString(raw.ingredientsText, 4000);
    if (!ingredientsText || ingredientsText.length < 3 || !/[\p{L}]/u.test(ingredientsText)) {
      return {
        status: 'UNCLEAR',
        reason: DEFAULT_UNCLEAR_REASON,
      };
    }
    const productName =
      asNonEmptyString(raw.productName, 120) ?? 'Scanned Pet Food Label';
    const data: FoodLabelResultData = {
      productName,
      ingredientsText,
    };
    return {
      status: 'OK',
      mode: 'food_label',
      data,
    };
  }

  const name = asNonEmptyString(raw.name, 120);
  const verdict = typeof raw.verdict === 'string' ? raw.verdict.toLowerCase() : '';
  const category = typeof raw.category === 'string' ? raw.category : '';
  const whyItMatters = asNonEmptyString(raw.whyItMatters, 700);
  const servingAndPrepTips = asNonEmptyString(raw.servingAndPrepTips, 500);

  if (!name || !VALID_VERDICTS.has(verdict as Verdict) || !whyItMatters) {
    return {
      status: 'UNCLEAR',
      reason: DEFAULT_UNCLEAR_REASON,
    };
  }

  const safeCategory: FoodCategory = VALID_CATEGORIES.has(category as FoodCategory)
    ? (category as FoodCategory)
    : 'Pantry & Sweets';

  const data: HumanFoodResultData = {
    name,
    shortName: asNonEmptyString(raw.shortName, 32) ?? name.slice(0, 22),
    emoji: asNonEmptyString(raw.emoji, 8) ?? '🍽️',
    category: safeCategory,
    verdict: verdict as Verdict,
    whyItMatters,
    servingAndPrepTips:
      servingAndPrepTips ?? 'Verify specific serving guidance with your veterinarian.',
    warningSigns: asStringArray(raw.warningSigns, 5, 140),
    saferAlternatives: asStringArray(raw.saferAlternatives, 3, 100),
    otherSpeciesNote: asNonEmptyString(raw.otherSpeciesNote, 240) ?? '',
  };

  return {
    status: 'OK',
    mode: 'human_food',
    data,
  };
}

export type UpstreamResult =
  | { ok: true; payload: AnalyzeResponse }
  | { ok: false; status: 429 | 502; code: string; message: string };

export async function callGeminiAnalyze(
  req: AnalyzeRequest,
  env: Env
): Promise<UpstreamResult> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 502,
      code: 'UPSTREAM_NOT_CONFIGURED',
      message: 'AI service secret is not configured.',
    };
  }

  const systemPrompt = buildSystemPrompt(req);
  const userText = buildUserContentText(req);
  const userParts: Record<string, unknown>[] = [{ text: userText }];

  if (req.inputType === 'image') {
    userParts.push({
      inlineData: {
        mimeType: req.mimeType,
        data: req.imageBase64,
      },
    });
  }

  const body = JSON.stringify({
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: userParts,
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.15,
    },
  });

  let sawUpstreamRateLimit = false;

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body,
      });

      if (res.status === 429) {
        sawUpstreamRateLimit = true;
        continue;
      }

      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          status: 502,
          code: 'UPSTREAM_AUTH_ERROR',
          message: 'Upstream AI authentication failed.',
        };
      }

      if (!res.ok) {
        continue;
      }

      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };

      const rawText =
        json.candidates?.[0]?.content?.parts
          ?.map((p) => (typeof p.text === 'string' ? p.text : ''))
          .join('\n')
          .trim() ?? '';

      const parsed = safeParseJson(rawText);
      const validated = normalizeValidatedResponse(parsed, req);
      if (validated) {
        return { ok: true, payload: validated };
      }
    } catch {
      // Try next fallback model without exposing internal details.
      continue;
    } finally {
      clearTimeout(timer);
    }
  }

  if (sawUpstreamRateLimit) {
    return {
      ok: false,
      status: 429,
      code: 'UPSTREAM_RATE_LIMITED',
      message: 'AI service is temporarily busy. Please try again shortly.',
    };
  }

  return {
    ok: false,
    status: 502,
    code: 'UPSTREAM_BAD_RESPONSE',
    message: 'AI service returned an invalid or unavailable response.',
  };
}
