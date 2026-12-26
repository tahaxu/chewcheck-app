import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { formatRelativeTime, useApp } from '../context/AppContext';
import { QUICK_CHECK_IDS, getHumanFoodById } from '../data/foods';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import { EmergencyVetModal } from '../components/EmergencyVetModal';
import { getSpeciesEmoji } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const {
    pets,
    activePet,
    history,
    isPro,
    setActivePet,
    recordHumanFoodCheck,
  } = useApp();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  const quickFoods = useMemo(
    () =>
      QUICK_CHECK_IDS.map((id) => getHumanFoodById(id)).filter(
        (f): f is NonNullable<typeof f> => Boolean(f)
      ),
    []
  );

  const recentChecks = useMemo(() => history.slice(0, 5), [history]);

  const handleQuickCheck = (foodId: string) => {
    const food = getHumanFoodById(foodId);
    if (!food) return;
    recordHumanFoodCheck(food, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: food.id,
      source: 'QUICK CHECK',
    });
  };

  const handleAddPet = () => {
    if (pets.length >= 1 && !isPro) {
      navigation.navigate('Paywall');
      return;
    }
    navigation.navigate('OnboardingPetSpecies', { mode: 'add' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Row */}
        <View style={styles.topRow}>
          <Pressable
            onPress={() => setSwitcherOpen(true)}
            style={({ pressed }) => [
              styles.petPill,
              pressed && { opacity: 0.85 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Active pet ${activePet.name}`}
          >
            <Text style={styles.petPillEmoji}>
              {getSpeciesEmoji(activePet.species)}
            </Text>
            <Text style={styles.petPillName} numberOfLines={1}>
              {activePet.name}
            </Text>
            <Ionicons
              name="chevron-down"
              size={14}
              color={COLORS.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={({ pressed }) => [
              styles.settingsBtn,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={COLORS.textSecondary}
            />
          </Pressable>
        </View>

        {/* Search Trigger Pill */}
        <Pressable
          onPress={() => navigation.navigate('Search')}
          style={({ pressed }) => [
            styles.searchBar,
            pressed && { backgroundColor: COLORS.surfaceSubtle },
          ]}
          accessibilityRole="search"
          accessibilityLabel={`Search foods for ${activePet.name}`}
        >
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.searchPlaceholder} numberOfLines={1}>
            Can {activePet.name} eat...? (e.g., grapes, cheese)
          </Text>
        </Pressable>

        {/* Dual Action Cards */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => navigation.navigate('Scan', { mode: 'human' })}
            style={({ pressed }) => [
              styles.actionCard,
              styles.actionCardTeal,
              pressed && { opacity: 0.92, transform: [{ scale: 0.985 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Check Human Food"
          >
            <View style={[styles.actionIconBox, styles.iconTeal]}>
              <Text style={styles.actionEmoji}>🥑</Text>
            </View>
            <Text style={styles.actionTitle}>Check Human{'\n'}Food</Text>
            <Text style={styles.actionSubTeal}>Photo or quick check</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Scan', { mode: 'label' })}
            style={({ pressed }) => [
              styles.actionCard,
              styles.actionCardDark,
              pressed && { opacity: 0.92, transform: [{ scale: 0.985 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Scan Food Label"
          >
            <View style={[styles.actionIconBox, styles.iconDark]}>
              <Text style={styles.actionEmoji}>🏷️</Text>
            </View>
            <Text style={styles.actionTitle}>Scan Food Label</Text>
            <Text style={styles.actionSubDark}>Score &amp; allergen alert</Text>
          </Pressable>
        </View>

        {/* Quick Checks */}
        <Text style={styles.sectionLabel}>QUICK CHECKS</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
        >
          {quickFoods.map((food) => (
            <Pressable
              key={food.id}
              onPress={() => handleQuickCheck(food.id)}
              style={({ pressed }) => [
                styles.quickChip,
                pressed && { backgroundColor: COLORS.primarySoft },
              ]}
            >
              <Text style={styles.quickEmoji}>{food.emoji}</Text>
              <Text style={styles.quickText}>{food.shortName}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Emergency Vet Banner */}
        <Pressable
          onPress={() => setEmergencyOpen(true)}
          style={({ pressed }) => [
            styles.emergencyCard,
            pressed && { opacity: 0.88 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Emergency Vet Info"
        >
          <Ionicons
            name="warning-outline"
            size={21}
            color={COLORS.avoidText}
          />
          <View style={styles.emergencyBody}>
            <Text style={styles.emergencyTitle}>
              Think your pet ate something toxic?
            </Text>
            <Text style={styles.emergencySub}>
              Tap for Emergency Vet Info
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={18} color={COLORS.avoidText} />
        </Pressable>

        {/* Recent Checks */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionLabelInline}>RECENT CHECKS</Text>
          <Pressable
            onPress={() => navigation.navigate('History')}
            accessibilityRole="button"
          >
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {recentChecks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No checks yet. Tap a Quick Check or scan a food label above!
            </Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recentChecks.map((item) => {
              const meta = VERDICT_META[item.verdict];
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (item.kind === 'pet_label' && item.labelResult) {
                      navigation.navigate('LabelResult', {
                        result: item.labelResult,
                      });
                    } else {
                      navigation.navigate('HumanFoodResult', {
                        itemType:
                          item.kind === 'pet_ingredient'
                            ? 'pet_ingredient'
                            : 'human_food',
                        itemId: item.itemId,
                        source:
                          item.source === 'QUICK CHECK'
                            ? 'QUICK CHECK'
                            : 'LOCAL REFERENCE',
                      });
                    }
                  }}
                  style={({ pressed }) => [
                    styles.recentCard,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <View style={styles.recentIcon}>
                    <Text style={styles.recentEmoji}>
                      {item.emoji ?? (item.kind === 'pet_label' ? '🏷️' : '🍽️')}
                    </Text>
                  </View>
                  <View style={styles.recentBody}>
                    <Text style={styles.recentTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.recentMeta} numberOfLines={1}>
                      {item.subtitle} • {formatRelativeTime(item.checkedAt)}
                    </Text>
                  </View>
                  <View style={[styles.verdictPill, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.verdictText, { color: meta.text }]}>
                      {item.kind === 'pet_label' && item.score !== undefined
                        ? `${item.score}/100`
                        : meta.badge}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <PetSwitcherModal
        visible={switcherOpen}
        pets={pets.length > 0 ? pets : [activePet]}
        activePetId={activePet.id}
        onClose={() => setSwitcherOpen(false)}
        onSelectPet={(pet) => setActivePet(pet.id)}
        onAddPet={handleAddPet}
      />

      <EmergencyVetModal
        visible={emergencyOpen}
        pet={activePet}
        onClose={() => setEmergencyOpen(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 34,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  petPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: '72%',
    ...SHADOWS.soft,
  },
  petPillEmoji: {
    fontSize: 17,
  },
  petPillName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 15,
    height: 50,
    marginBottom: 18,
    ...SHADOWS.soft,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionCard: {
    flex: 1,
    borderRadius: RADII.hero,
    padding: 16,
    minHeight: 156,
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  actionCardTeal: {
    backgroundColor: COLORS.primary,
  },
  actionCardDark: {
    backgroundColor: COLORS.dark,
  },
  actionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  iconTeal: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  iconDark: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  actionEmoji: {
    fontSize: 22,
  },
  actionTitle: {
    fontSize: 17.5,
    lineHeight: 22,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  actionSubTeal: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.86)',
    fontWeight: '500',
  },
  actionSubDark: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.72)',
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  quickRow: {
    gap: 9,
    paddingRight: 16,
    marginBottom: 20,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...SHADOWS.soft,
  },
  quickEmoji: {
    fontSize: 15,
  },
  quickText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.card,
    paddingHorizontal: 15,
    paddingVertical: 15,
    marginBottom: 24,
  },
  emergencyBody: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.avoidText,
  },
  emergencySub: {
    fontSize: 12.5,
    color: '#B91C1C',
    marginTop: 2,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionLabelInline: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
  },
  seeAll: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  recentList: {
    gap: 10,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 14,
    gap: 12,
    ...SHADOWS.soft,
  },
  recentIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentEmoji: {
    fontSize: 20,
  },
  recentBody: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  recentMeta: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  verdictPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  verdictText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 18,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
