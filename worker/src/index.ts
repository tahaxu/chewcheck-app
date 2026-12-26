import { authorizeRequest } from './auth';
import { callGeminiAnalyze } from './gemini';
import { checkRateLimit } from './rateLimit';
import { Env, ErrorResponseBody } from './types';
import { readJsonBodyWithLimit, validateAnalyzeRequest } from './validation';

function buildCorsHeaders(request: Request, env: Env): Record<string, string> {
  const allowedList = (env.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const origin = request.headers.get('Origin')?.trim() ?? '';

  if (!origin || allowedList.length === 0) {
    return {};
  }
  if (allowedList.includes('*') || allowedList.includes(origin)) {
    return {
      'Access-Control-Allow-Origin': allowedList.includes('*') ? '*' : origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-RC-App-User-Id',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
  }
  return {};
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function errorResponse(
  status: number,
  code: string,
  message: string,
  extraHeaders: Record<string, string> = {}
): Response {
  const payload: ErrorResponseBody = { status: 'ERROR', code, message };
  return jsonResponse(payload, status, extraHeaders);
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env): Promise<Response> {
    const cors = buildCorsHeaders(request, env);

    // Allow browser CORS preflight only; reject GET and all other HTTP methods with 405.
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          Allow: 'POST, OPTIONS',
        },
      });
    }

    if (request.method !== 'POST') {
      return errorResponse(
        405,
        'METHOD_NOT_ALLOWED',
        'Only POST requests are accepted.',
        { ...cors, Allow: 'POST, OPTIONS' }
      );
    }

    // Optional RevenueCat entitlement verification middleware point.
    const auth = await authorizeRequest(request, env);
    if (!auth.ok) {
      return errorResponse(auth.status, auth.code, auth.message, cors);
    }

    // Per-IP rate limiting (uses native RATE_LIMITER binding when configured).
    const rate = await checkRateLimit(request, env);
    if (!rate.allowed) {
      return errorResponse(
        429,
        'RATE_LIMITED',
        'Too many requests. Please wait a moment and try again.',
        { ...cors, 'Retry-After': String(rate.retryAfterSeconds) }
      );
    }

    const contentType = request.headers.get('Content-Type')?.toLowerCase() ?? '';
    if (!contentType.includes('application/json')) {
      return errorResponse(
        400,
        'INVALID_CONTENT_TYPE',
        'Content-Type must be application/json.',
        cors
      );
    }

    const readRes = await readJsonBodyWithLimit(request);
    if (!readRes.ok) {
      return errorResponse(readRes.status, readRes.code, readRes.message, cors);
    }

    const validated = validateAnalyzeRequest(readRes.body);
    if (!validated.ok) {
      return errorResponse(400, 'INVALID_PAYLOAD', validated.message, cors);
    }

    const upstream = await callGeminiAnalyze(validated.value, env);
    if (!upstream.ok) {
      return errorResponse(upstream.status, upstream.code, upstream.message, cors);
    }

    return jsonResponse(upstream.payload, 200, cors);
  },
};

export default worker;
