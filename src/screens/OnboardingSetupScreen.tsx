import React, { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import {
  OptionalHealthTag,
  getSpeciesEmoji,
} from '../types/chewcheck';
import { COLORS, RADII } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OnboardingSetup'>;

export const OnboardingSetupScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { draft } = route.params;
  const { completeOnboarding } = useApp();
  const [completedStep, setCompletedStep] = useState(0);
  const [fadeAnims] = useState(() => [
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  const checklist = [
    'Loading offline danger library',
    `Applying ${draft.species} species rules`,
    'Setting allergy & label alerts',
  ];

  useEffect(() => {
    const timers = checklist.map((_, idx) =>
      setTimeout(() => {
        setCompletedStep(idx + 1);
        Animated.timing(fadeAnims[idx], {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }).start();
      }, 280 + idx * 420)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleContinue = () => {
    completeOnboarding({
      species: draft.species,
      name: draft.name,
      ageStage: draft.ageStage,
      weight: draft.weight,
      weightUnit: draft.weightUnit,
      breed: draft.breed,
      allergies: draft.allergies,
      tags: draft.tags as OptionalHealthTag[],
    });
    navigation.reset({
      index: 0,
      routes: [{ name: 'Paywall', params: { fromOnboarding: true } }],
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.center}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarInner}>
              <Text style={styles.avatarEmoji}>
                {getSpeciesEmoji(draft.species)}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>
            Customizing ChewCheck for{'\n'}
            {draft.name}...
          </Text>

          <View style={styles.list}>
            {checklist.map((item, idx) => {
              const done = completedStep > idx;
              return (
                <Animated.View
                  key={item}
                  style={[
                    styles.checkRow,
                    {
                      opacity: done ? fadeAnims[idx] : 0.45,
                    },
                  ]}
                >
                  <Ionicons
                    name={done ? 'checkmark' : 'ellipse-outline'}
                    size={18}
                    color={done ? COLORS.primary : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.checkText,
                      done && styles.checkTextDone,
                    ]}
                  >
                    {item}
                  </Text>
                </Animated.View>
              );
            })}
          </View>
        </View>

        <View style={styles.bottom}>
          <View style={styles.disclaimerCard}>
            <Ionicons
              name="warning-outline"
              size={20}
              color={COLORS.amberIcon}
              style={{ marginTop: 1 }}
            />
            <Text style={styles.disclaimerText}>
              <Text style={styles.disclaimerBold}>
                For informational purposes only
              </Text>{' '}
              — not veterinary advice. Always contact a licensed veterinarian in
              an emergency.
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.ctaBtn,
              pressed && { opacity: 0.92 },
            ]}
          >
            <Text style={styles.ctaText}>I Understand, Continue</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  avatarRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2.5,
    borderColor: COLORS.primaryRing,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  avatarInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 26,
  },
  list: {
    gap: 12,
    alignSelf: 'center',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  checkTextDone: {
    color: COLORS.textSecondary,
  },
  bottom: {
    gap: 14,
  },
  disclaimerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: RADII.card,
    padding: 16,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.amberText,
  },
  disclaimerBold: {
    fontWeight: '800',
    color: COLORS.amberText,
  },
  ctaBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
