import { Linking, Platform } from 'react-native';

export const PRIVACY_POLICY_URL =
  'https://sites.google.com/view/chewcheck/home-page';

export const TERMS_OF_USE_URL =
  'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export const ANNUAL_PRICE_FALLBACK = '$49.99';
export const WEEKLY_PRICE_FALLBACK = '$4.99';

export const EMERGENCY_MAPS_URL =
  Platform.OS === 'ios'
    ? 'https://maps.apple.com/?q=24+hour+emergency+vet'
    : 'https://maps.google.com/?q=24+hour+emergency+vet+near+me';

export const EMERGENCY_HOTLINES = [
  {
    id: 'aspca',
    title: 'ASPCA Animal Poison Control',
    phoneDisplay: '(888) 426-4435',
    tel: 'tel:18884264435',
  },
  {
    id: 'pph',
    title: 'Pet Poison Helpline',
    phoneDisplay: '(855) 764-7661',
    tel: 'tel:18557647661',
  },
] as const;

/**
 * Opens an external URL or tel: link safely without using native Alert.alert.
 * Returns true if the link was opened, false otherwise so callers can display
 * a themed, localized alert.
 */
export async function openExternalUrl(url: string): Promise<boolean> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return true;
    }
    // Attempt opening directly for universal https links even if canOpenURL is conservative
    if (url.startsWith('https://')) {
      await Linking.openURL(url);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
