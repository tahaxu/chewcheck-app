import { Alert, Linking } from 'react-native';

export const PRIVACY_POLICY_URL =
  'https://sites.google.com/view/chewcheck/home-page';

export const TERMS_OF_USE_URL =
  'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

export const ANNUAL_PRICE_FALLBACK = '$49.99';
export const WEEKLY_PRICE_FALLBACK = '$4.99';

export const EMERGENCY_HOTLINES = [
  {
    id: 'aspca',
    title: 'ASPCA Animal Poison Control',
    phoneDisplay: '(888) 426-4435',
    tel: 'tel:18884264435',
    subtitle: '24/7 US Helpline • (888) 426-4435',
    feeNote: 'Consultation fee may apply',
  },
  {
    id: 'pph',
    title: 'Pet Poison Helpline',
    phoneDisplay: '(855) 764-7661',
    tel: 'tel:18557647661',
    subtitle: '24/7 US Helpline • (855) 764-7661',
    feeNote: 'Consultation fee may apply',
  },
] as const;

export async function openExternalUrl(
  url: string,
  fallbackMessage?: string
): Promise<void> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return;
    }
    // Attempt opening directly for universal https links even if canOpenURL is conservative
    if (url.startsWith('https://')) {
      await Linking.openURL(url);
      return;
    }
    Alert.alert(
      'Unable to Open Link',
      fallbackMessage ?? `Please visit or dial: ${url}`
    );
  } catch {
    Alert.alert(
      'Unable to Open Link',
      fallbackMessage ?? `Please visit or dial: ${url}`
    );
  }
}
