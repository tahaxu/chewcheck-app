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

interface HowScoringModalProps {
  visible: boolean;
  onClose: () => void;
}

const SCORE_FACTORS = [
  {
    icon: 'add-circle',
    color: COLORS.safe,
    bg: COLORS.safeSoft,
    title: 'Named Animal Proteins & Natural Nutrients',
    desc: 'Whole meats (like deboned salmon or turkey), taurine, prebiotics, pumpkin, and natural Vitamin E (mixed tocopherols) raise the 0–100 score.',
  },
  {
    icon: 'alert-circle',
    color: COLORS.caution,
    bg: COLORS.cautionSoft,
    title: 'Fillers & Unnamed By-Products',
    desc: 'Generic meat by-product meals, wheat gluten, corn gluten meal, soy fillers, and thickeners like carrageenan reduce the score modestly.',
  },
  {
    icon: 'warning',
    color: COLORS.avoid,
    bg: COLORS.avoidSoft,
    title: 'Harsh Additives & Toxic Seasonings',
    desc: 'Synthetic preservatives (BHA/BHT/ethoxyquin), propylene glycol, artificial dyes, corn syrup, xylitol, and onion/garlic powder carry heavy penalties.',
  },
  {
    icon: 'paw',
    color: COLORS.primary,
    bg: COLORS.primarySoft,
    title: 'Personalized Allergen Matching',
    desc: 'Any ingredient matching your active pet’s saved allergies (including custom entries) triggers a top red Allergen Alert and lowers the formula rating.',
  },
];

export const HowScoringModal: React.FC<HowScoringModalProps> = ({
  visible,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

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
            <Text style={styles.title}>How Scoring Works</Text>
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
            <Text style={styles.intro}>
              Every pet food label starts at a neutral baseline of{' '}
              <Text style={styles.bold}>68 / 100</Text> and adjusts based on
              ingredient quality, additives, and your pet’s individual allergy
              profile.
            </Text>

            <View style={styles.factors}>
              {SCORE_FACTORS.map((item) => (
                <View key={item.title} style={styles.factorCard}>
                  <View
                    style={[styles.iconCircle, { backgroundColor: item.bg }]}
                  >
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={item.color}
                    />
                  </View>
                  <View style={styles.factorBody}>
                    <Text style={styles.factorTitle}>{item.title}</Text>
                    <Text style={styles.factorDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.legendCard}>
              <Text style={styles.legendTitle}>SCORE RANGES</Text>
              <View style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: COLORS.safe }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>72–100 (SAFE):</Text> Strong named
                  ingredients, no saved allergen matches
                </Text>
              </View>
              <View style={styles.legendRow}>
                <View
                  style={[styles.dot, { backgroundColor: COLORS.caution }]}
                />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>45–71 (CAUTION):</Text> Mixed
                  quality or filler-heavy formula
                </Text>
              </View>
              <View style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: COLORS.avoid }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>0–44 or Allergen (AVOID):</Text>{' '}
                  Harsh additives or matched pet allergy
                </Text>
              </View>
            </View>

            <Text style={styles.disclaimer}>
              For informational reference only — always consult a licensed
              veterinarian for specialized medical or prescription diets.
            </Text>
          </ScrollView>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.doneBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.doneText}>Got It</Text>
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
    maxHeight: '84%',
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
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  factors: {
    gap: 10,
    marginBottom: 16,
  },
  factorCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 13,
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factorBody: {
    flex: 1,
  },
  factorTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },
  factorDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  legendCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
    marginBottom: 12,
  },
  legendTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  disclaimer: {
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 8,
  },
  doneBtn: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
    alignItems: 'center',
  },
  doneText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
