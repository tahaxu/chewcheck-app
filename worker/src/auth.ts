import { Env } from './types';

export type AuthOutcome =
  | { ok: true }
  | { ok: false; status: 401 | 501; code: string; message: string };

/**
 * Clean middleware hook for future RevenueCat subscription verification.
 *
 * When you're ready to enforce paid-only AI requests:
 * 1. Set secret: `npx wrangler secret put REVENUECAT_SECRET_API_KEY`
 * 2. Set `REQUIRE_REVENUECAT = "true"` in `wrangler.toml`
 * 3. Send the RevenueCat anonymous/app user ID from the app (e.g. `X-RC-App-User-Id`)
 * 4. Verify `GET https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`
 *    with `Authorization: Bearer ${env.REVENUECAT_SECRET_API_KEY}` and check active entitlement `chewcheck_pro`.
 */
export async function authorizeRequest(
  request: Request,
  env: Env
): Promise<AuthOutcome> {
  if (env.REQUIRE_REVENUECAT !== 'true') {
    return { ok: true };
  }

  const appUserId = request.headers.get('X-RC-App-User-Id')?.trim();
  if (!appUserId) {
    return {
      ok: false,
      status: 401,
      code: 'AUTH_REQUIRED',
      message: 'Subscription verification header is missing.',
    };
  }

  if (!env.REVENUECAT_SECRET_API_KEY) {
    return {
      ok: false,
      status: 501,
      code: 'AUTH_NOT_CONFIGURED',
      message: 'Subscription verification is not configured on the server.',
    };
  }

  // Fail closed until RevenueCat REST verification is wired up with your entitlement rules.
  return {
    ok: false,
    status: 501,
    code: 'AUTH_NOT_IMPLEMENTED',
    message: 'Enable RevenueCat verification logic in worker/src/auth.ts.',
  };
}
