import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PACKAGE_TYPE,
  PURCHASES_ERROR_CODE,
  PurchasesEntitlementInfo,
  PurchasesOfferings,
  PurchasesPackage,
} from 'react-native-purchases';
import { ProPlan } from '../types/chewcheck';
import { openExternalUrl } from '../constants/legal';

export const PRO_ENTITLEMENT_ID = 'chewcheck_pro';
export const ANNUAL_PACKAGE_ID = '$rc_annual';
export const WEEKLY_PACKAGE_ID = '$rc_weekly';

export const IOS_MANAGE_SUBSCRIPTIONS_URL =
  'https://apps.apple.com/account/subscriptions';
export const ANDROID_MANAGE_SUBSCRIPTIONS_URL =
  'https://play.google.com/store/account/subscriptions';

function getRevenueCatApiKey(): string {
  if (typeof process === 'undefined' || !process.env) return '';
  if (Platform.OS === 'ios') {
    return (process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '').trim();
  }
  if (Platform.OS === 'android') {
    return (process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '').trim();
  }
  return '';
}

let isConfigured = false;

export function isLiveRevenueCatAvailable(): boolean {
  return (
    (Platform.OS === 'ios' || Platform.OS === 'android') &&
    Boolean(getRevenueCatApiKey())
  );
}

/**
 * Configures RevenueCat safely using public environment keys.
 * Returns false in web, Expo Go without keys, or unconfigured environments.
 */
export function initRevenueCat(): boolean {
  if (isConfigured) return true;
  const apiKey = getRevenueCatApiKey();
  if (!apiKey || (Platform.OS !== 'ios' && Platform.OS !== 'android')) {
    return false;
  }
  try {
    if (typeof Purchases.setLogLevel === 'function') {
      Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN).catch(
        () => undefined
      );
    }
    Purchases.configure({ apiKey });
    isConfigured = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Async guard that checks Purchases.isConfigured() across Fast Refresh boundaries.
 */
export async function ensureRevenueCatConfigured(): Promise<boolean> {
  if (isConfigured) return true;
  if (!isLiveRevenueCatAvailable()) return false;
  try {
    if (typeof Purchases.isConfigured === 'function') {
      const already = await Purchases.isConfigured();
      if (already) {
        isConfigured = true;
        return true;
      }
    }
  } catch {
    // Fall through to configure.
  }
  return initRevenueCat();
}

/**
 * Finds the active chewcheck_pro entitlement strictly (exact match, then case-insensitive fallback).
 */
export function getActiveProEntitlement(
  info: CustomerInfo | null | undefined
): PurchasesEntitlementInfo | null {
  const active = info?.entitlements?.active;
  if (!active) return null;

  const exact = active[PRO_ENTITLEMENT_ID];
  if (exact && exact.isActive !== false) return exact;

  const targetLower = PRO_ENTITLEMENT_ID.toLowerCase();
  const caseInsensitive = Object.entries(active).find(
    ([key, ent]) => key.toLowerCase() === targetLower && ent?.isActive !== false
  );
  return caseInsensitive ? caseInsensitive[1] : null;
}

export function hasActiveProEntitlement(
  info: CustomerInfo | null | undefined
): boolean {
  return Boolean(getActiveProEntitlement(info));
}

export function shouldCancelTrialReminder(
  info: CustomerInfo | null | undefined
): boolean {
  const proEnt = getActiveProEntitlement(info);
  if (!proEnt) return true;
  if (proEnt.periodType && proEnt.periodType !== 'TRIAL') return true;
  return proEnt.willRenew === false;
}

export function inferPlanFromCustomerInfo(
  info: CustomerInfo | null | undefined
): ProPlan {
  const productId = (
    getActiveProEntitlement(info)?.productIdentifier ?? ''
  ).toLowerCase();
  return productId.includes('week') ? 'weekly' : 'yearly';
}

export function packageToProPlan(pkg: PurchasesPackage): ProPlan {
  if (
    pkg.identifier === WEEKLY_PACKAGE_ID ||
    pkg.packageType === PACKAGE_TYPE.WEEKLY
  ) {
    return 'weekly';
  }
  if (
    pkg.identifier === ANNUAL_PACKAGE_ID ||
    pkg.packageType === PACKAGE_TYPE.ANNUAL
  ) {
    return 'yearly';
  }
  const combined = `${pkg.identifier} ${pkg.product.identifier}`.toLowerCase();
  return combined.includes('week') ? 'weekly' : 'yearly';
}

export interface OfferingsLoadResult {
  ok: boolean;
  offeringId: string | null;
  packages: PurchasesPackage[];
  annualPackage: PurchasesPackage | null;
  weeklyPackage: PurchasesPackage | null;
  error?: string;
}

function pickOffering(offerings: PurchasesOfferings) {
  if (offerings.current) return offerings.current;
  if (offerings.all?.default) return offerings.all.default;
  const allList = Object.values(offerings.all ?? {});
  return allList.length > 0 ? allList[0] : null;
}

export async function getOfferingsSafe(): Promise<OfferingsLoadResult> {
  const ready = await ensureRevenueCatConfigured();
  if (!ready) {
    return {
      ok: false,
      offeringId: null,
      packages: [],
      annualPackage: null,
      weeklyPackage: null,
      error: 'not_configured',
    };
  }
  try {
    const offerings = await Purchases.getOfferings();
    const current = pickOffering(offerings);
    const packages = current?.availablePackages ?? [];

    const annualPackage =
      current?.annual ??
      packages.find((p) => {
        const combined = `${p.identifier} ${p.product.identifier}`.toLowerCase();
        return (
          p.identifier === ANNUAL_PACKAGE_ID ||
          p.packageType === PACKAGE_TYPE.ANNUAL ||
          combined.includes('year') ||
          combined.includes('annual')
        );
      }) ??
      null;

    const weeklyPackage =
      current?.weekly ??
      packages.find((p) => {
        const combined = `${p.identifier} ${p.product.identifier}`.toLowerCase();
        return (
          p.identifier === WEEKLY_PACKAGE_ID ||
          p.packageType === PACKAGE_TYPE.WEEKLY ||
          combined.includes('week')
        );
      }) ??
      null;

    return {
      ok: true,
      offeringId: current?.identifier ?? null,
      packages,
      annualPackage,
      weeklyPackage,
    };
  } catch (err: unknown) {
    const e = err as { message?: string } | null;
    return {
      ok: false,
      offeringId: null,
      packages: [],
      annualPackage: null,
      weeklyPackage: null,
      error: e?.message || 'offerings_error',
    };
  }
}

export async function getCustomerInfoSafe(): Promise<CustomerInfo | null> {
  const ready = await ensureRevenueCatConfigured();
  if (!ready) return null;
  try {
    return await Purchases.getCustomerInfo();
  } catch {
    return null;
  }
}

export type PurchaseResult =
  | {
      ok: true;
      isPro: boolean;
      plan: ProPlan;
      customerInfo: CustomerInfo;
    }
  | {
      ok: false;
      cancelled: boolean;
      error?: string;
    };

export async function purchasePackageSafe(
  pkg: PurchasesPackage
): Promise<PurchaseResult> {
  const ready = await ensureRevenueCatConfigured();
  if (!ready) {
    return { ok: false, cancelled: false, error: 'not_configured' };
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    let finalInfo = customerInfo;
    let isPro = hasActiveProEntitlement(finalInfo);

    // StoreKit/RevenueCat can occasionally lag a moment before reflecting the active entitlement.
    if (!isPro) {
      if (typeof Purchases.invalidateCustomerInfoCache === 'function') {
        await Purchases.invalidateCustomerInfoCache().catch(() => undefined);
      }
      const refreshed = await getCustomerInfoSafe();
      if (refreshed) {
        finalInfo = refreshed;
        isPro = hasActiveProEntitlement(refreshed);
      }
    }

    return {
      ok: true,
      isPro,
      plan: packageToProPlan(pkg),
      customerInfo: finalInfo,
    };
  } catch (err: unknown) {
    const e = err as {
      userCancelled?: boolean;
      code?: string;
      message?: string;
    } | null;

    if (e?.code === PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) {
      const restored = await restorePurchasesSafe();
      if (restored.ok) {
        return {
          ok: true,
          isPro: restored.isPro,
          plan: restored.plan,
          customerInfo: restored.customerInfo,
        };
      }
    }

    const cancelled =
      Boolean(e?.userCancelled) ||
      e?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
    return {
      ok: false,
      cancelled,
      error: e?.message,
    };
  }
}

export type RestoreResult =
  | {
      ok: true;
      isPro: boolean;
      plan: ProPlan;
      customerInfo: CustomerInfo;
    }
  | {
      ok: false;
      error?: string;
    };

export async function restorePurchasesSafe(): Promise<RestoreResult> {
  const ready = await ensureRevenueCatConfigured();
  if (!ready) {
    return { ok: false, error: 'not_configured' };
  }
  try {
    const customerInfo = await Purchases.restorePurchases();
    return {
      ok: true,
      isPro: hasActiveProEntitlement(customerInfo),
      plan: inferPlanFromCustomerInfo(customerInfo),
      customerInfo,
    };
  } catch (err: unknown) {
    const e = err as { message?: string } | null;
    return { ok: false, error: e?.message };
  }
}

export async function openManageSubscriptionsSafe(): Promise<boolean> {
  const fallbackUrl =
    Platform.OS === 'android'
      ? ANDROID_MANAGE_SUBSCRIPTIONS_URL
      : IOS_MANAGE_SUBSCRIPTIONS_URL;

  try {
    const ready = await ensureRevenueCatConfigured();
    if (ready && typeof Purchases.showManageSubscriptions === 'function') {
      await Purchases.showManageSubscriptions();
      return true;
    }
  } catch {
    // Fall back to store subscriptions URL.
  }

  return openExternalUrl(fallbackUrl);
}

export function subscribeToCustomerInfoUpdates(
  listener: (info: CustomerInfo) => void
): () => void {
  if (!isConfigured) return () => undefined;
  try {
    Purchases.addCustomerInfoUpdateListener(listener);
    return () => {
      try {
        Purchases.removeCustomerInfoUpdateListener(listener);
      } catch {
        // Ignore listener cleanup errors.
      }
    };
  } catch {
    return () => undefined;
  }
}
