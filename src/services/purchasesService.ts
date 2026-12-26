import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PACKAGE_TYPE,
  PURCHASES_ERROR_CODE,
  PurchasesPackage,
} from 'react-native-purchases';
import { ProPlan } from '../types/chewcheck';

export const PRO_ENTITLEMENT_ID = 'pro';
export const ANNUAL_PACKAGE_ID = '$rc_annual';
export const WEEKLY_PACKAGE_ID = '$rc_weekly';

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

export function hasActiveProEntitlement(
  info: CustomerInfo | null | undefined
): boolean {
  return Boolean(info?.entitlements?.active?.[PRO_ENTITLEMENT_ID]);
}

export function shouldCancelTrialReminder(
  info: CustomerInfo | null | undefined
): boolean {
  const proEnt = info?.entitlements?.active?.[PRO_ENTITLEMENT_ID];
  if (!proEnt) return true;
  return proEnt.willRenew === false;
}

export function inferPlanFromCustomerInfo(
  info: CustomerInfo | null | undefined
): ProPlan {
  const productId = (
    info?.entitlements?.active?.[PRO_ENTITLEMENT_ID]?.productIdentifier ?? ''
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

export async function getOfferingsSafe(): Promise<{
  offeringId: string | null;
  packages: PurchasesPackage[];
}> {
  if (!initRevenueCat()) return { offeringId: null, packages: [] };
  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    return {
      offeringId: current?.identifier ?? null,
      packages: current?.availablePackages ?? [],
    };
  } catch {
    return { offeringId: null, packages: [] };
  }
}

export async function getCustomerInfoSafe(): Promise<CustomerInfo | null> {
  if (!initRevenueCat()) return null;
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
      error: string;
    };

export async function purchasePackageSafe(
  pkg: PurchasesPackage
): Promise<PurchaseResult> {
  if (!initRevenueCat()) {
    return { ok: false, cancelled: false, error: 'not_configured' };
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return {
      ok: true,
      isPro: hasActiveProEntitlement(customerInfo),
      plan: packageToProPlan(pkg),
      customerInfo,
    };
  } catch (err: unknown) {
    const e = err as {
      userCancelled?: boolean;
      code?: string;
      message?: string;
    } | null;
    const cancelled =
      Boolean(e?.userCancelled) ||
      e?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
    return {
      ok: false,
      cancelled,
      error: e?.message || 'Purchase failed. Please try again.',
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
      error: string;
    };

export async function restorePurchasesSafe(): Promise<RestoreResult> {
  if (!initRevenueCat()) {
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
    return { ok: false, error: e?.message || 'Could not restore purchases.' };
  }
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
