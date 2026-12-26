import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADII } from '../theme/theme';

export type LegalDocType = 'terms' | 'privacy' | 'disclaimer';

interface LegalModalProps {
  visible: boolean;
  type: LegalDocType;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  LegalDocType,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  terms: {
    title: 'Terms of Service',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Informational Purpose Only',
        body: 'ChewCheck provides general reference information about common human foods and pet food ingredients for dogs and cats. ChewCheck is not a veterinary service, does not provide medical diagnoses, and must never replace advice from a licensed veterinarian.',
      },
      {
        heading: '2. Emergency Situations',
        body: 'If you believe your pet has eaten something toxic or is showing signs of distress, contact your licensed veterinarian or a 24/7 animal poison control hotline immediately.',
      },
      {
        heading: '3. Subscriptions & Free Trials',
        body: 'ChewCheck Pro offers optional weekly and yearly auto-renewing subscriptions. Yearly plans may include a 3-day free trial. Subscriptions renew automatically unless canceled at least 24 hours before the end of the current period in your Apple App Store or Google Play account settings.',
      },
      {
        heading: '4. Local Data & Accuracy',
        body: 'Food formulations and ingredient recipes can change without notice. Always inspect the actual product packaging before feeding any food or treat to your pet.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. On-Device Storage',
        body: 'Your pet profiles, allergy tags, scan history, and saved favorites are stored locally on your device using secure local storage. ChewCheck does not require an account login or cloud registration.',
      },
      {
        heading: '2. Camera & Photo Library',
        body: 'Camera and photo library permissions are requested strictly when you choose to scan a food item or pet food label. Photos are never sold, tracked for advertising, or used to build external profiles.',
      },
      {
        heading: '3. Notifications',
        body: 'Optional local notifications are used only to send a trial reminder 48 hours after starting an annual 3-day free trial. You can revoke notification permission anytime in your device settings.',
      },
      {
        heading: '4. Purchases',
        body: 'In-app subscription transactions are processed directly by Apple App Store or Google Play through RevenueCat. ChewCheck never sees or stores your payment card details.',
      },
    ],
  },
  disclaimer: {
    title: 'Veterinary Disclaimer',
    updated: 'Important Safety Notice',
    sections: [
      {
        heading: 'Not Veterinary Advice',
        body: 'All verdicts (SAFE, CAUTION, AVOID), ingredient scores (0–100), warning signs, and serving tips in ChewCheck are provided strictly for educational and informational reference.',
      },
      {
        heading: 'Every Pet Is Different',
        body: 'Individual dogs and cats vary in weight, breed sensitivity, medical history, kidney/liver health, medications, and food allergies. Always consult a licensed veterinarian before introducing new foods or treating suspected ingestion.',
      },
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({
  visible,
  type,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const doc = LEGAL_CONTENT[type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 20) + 10 },
          ]}
          onPress={() => undefined}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{doc.title}</Text>
              <Text style={styles.subtitle}>{doc.updated}</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {doc.sections.map((sec) => (
              <View key={sec.heading} style={styles.section}>
                <Text style={styles.heading}>{sec.heading}</Text>
                <Text style={styles.body}>{sec.body}</Text>
              </View>
            ))}
          </ScrollView>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.doneBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.doneText}>Close</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '82%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.borderStrong,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 16,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 5,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  doneBtn: {
    marginTop: 10,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
