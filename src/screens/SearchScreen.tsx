import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { HUMAN_FOODS, buildPersonalizedFoodRule } from '../data/foods';
import { PET_INGREDIENTS } from '../data/petIngredients';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import {
  BROWSE_CATEGORIES,
  BrowseCategory,
  Verdict,
  getSpeciesEmoji,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FilterKey =
  | 'all'
  | 'human'
  | 'pet'
  | 'safe'
  | 'caution'
  | 'avoid';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'human', label: 'Human Foods' },
  { key: 'pet', label: 'Pet Ingredients' },
  { key: 'safe', label: 'Safe' },
  { key: 'caution', label: 'Caution' },
  { key: 'avoid', label: 'Avoid' },
];

interface UnifiedEntry {
  key: string;
  itemType: 'human_food' | 'pet_ingredient';
  id: string;
  name: string;
  subtitle: string;
  category: string;
  keywords: string[];
  verdict: Verdict;
}

export const SearchScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    pets,
    activePet,
    isPro,
    setActivePet,
    recordHumanFoodCheck,
    recordPetIngredientCheck,
  } = useApp();

  const [query, setQuery] = useState(route.params?.initialQuery ?? '');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedCategory, setSelectedCategory] =
    useState<BrowseCategory | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const allEntries = useMemo<UnifiedEntry[]>(() => {
    const humanEntries: UnifiedEntry[] = HUMAN_FOODS.map((food) => {
      const rule = buildPersonalizedFoodRule(food, activePet);
      return {
        key: `h:${food.id}`,
        itemType: 'human_food',
        id: food.id,
        name: food.name,
        subtitle: `Human Food • ${food.category}`,
        category: food.category,
        keywords: food.keywords,
        verdict: rule.verdict,
      };
    });

    const petEntries: UnifiedEntry[] = PET_INGREDIENTS.map((ing) => ({
      key: `p:${ing.id}`,
      itemType: 'pet_ingredient',
      id: ing.id,
      name: ing.name,
      subtitle: `Pet Ingredient • ${ing.category}`,
      category: ing.category,
      keywords: ing.keywords,
      verdict: ing.verdict,
    }));

    return [...humanEntries, ...petEntries];
  }, [activePet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((item) => {
      if (filter === 'human' && item.itemType !== 'human_food') return false;
      if (filter === 'pet' && item.itemType !== 'pet_ingredient') return false;
      if (
        (filter === 'safe' || filter === 'caution' || filter === 'avoid') &&
        item.verdict !== filter
      ) {
        return false;
      }
      if (selectedCategory) {
        if (item.itemType === 'human_food') {
          if (item.category !== selectedCategory) return false;
        } else {
          // Allow relevant Dairy/Produce/Protein pet ingredients to match gracefully
          const catMatch =
            (selectedCategory === 'Dairy' && item.category === 'Dairy') ||
            (selectedCategory === 'Meat & Fish' &&
              item.category === 'Protein') ||
            (selectedCategory === 'Seasonings' &&
              (item.category === 'Seasoning' ||
                item.category === 'Toxic Seasoning'));
          if (!catMatch) return false;
        }
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allEntries, filter, query, selectedCategory]);

  const handleOpenEntry = (entry: UnifiedEntry) => {
    if (entry.itemType === 'human_food') {
      const food = HUMAN_FOODS.find((f) => f.id === entry.id);
      if (food) recordHumanFoodCheck(food, activePet, 'LOCAL REFERENCE');
    } else {
      const ing = PET_INGREDIENTS.find((i) => i.id === entry.id);
      if (ing) recordPetIngredientCheck(ing, activePet);
    }
    navigation.navigate('HumanFoodResult', {
      itemType: entry.itemType,
      itemId: entry.id,
      source: 'LOCAL REFERENCE',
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Search</Text>
          <Pressable
            onPress={() => setSwitcherOpen(true)}
            style={styles.petPill}
            accessibilityRole="button"
          >
            <Text style={styles.petEmoji}>
              {getSpeciesEmoji(activePet.species)}
            </Text>
            <Text style={styles.petName} numberOfLines={1}>
              {activePet.name}
            </Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search foods or ingredients..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons
                name="close-circle"
                size={18}
                color={COLORS.textMuted}
              />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((chip) => {
            const active = filter === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setFilter(chip.key)}
                style={[
                  styles.filterChip,
                  active && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 2-Column Category Grid */}
        <View style={styles.catGrid}>
          {BROWSE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() =>
                  setSelectedCategory((prev) => (prev === cat ? null : cat))
                }
                style={[
                  styles.catCard,
                  active && styles.catCardActive,
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    active && styles.catTextActive,
                  ]}
                >
                  {cat}
                </Text>
                {active && (
                  <Ionicons
                    name="close-circle"
                    size={16}
                    color={COLORS.primaryDark}
                  />
                )}
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matches found</Text>
            <Text style={styles.emptySub}>
              Try another keyword or clear your active filter.
            </Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setFilter('all');
                setSelectedCategory(null);
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetText}>Reset Filters</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.resultsList}>
            {filtered.map((entry) => {
              const meta = VERDICT_META[entry.verdict];
              return (
                <Pressable
                  key={entry.key}
                  onPress={() => handleOpenEntry(entry)}
                  style={({ pressed }) => [
                    styles.resultCard,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <View style={styles.resultBody}>
                    <Text style={styles.resultName}>{entry.name}</Text>
                    <Text style={styles.resultSub}>{entry.subtitle}</Text>
                  </View>
                  <View
                    style={[
                      styles.verdictPill,
                      { backgroundColor: meta.bg },
                    ]}
                  >
                    <Text style={[styles.verdictText, { color: meta.text }]}>
                      {meta.badge}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  petPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
    maxWidth: '48%',
    ...SHADOWS.soft,
  },
  petEmoji: {
    fontSize: 15,
  },
  petName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  filterRow: {
    gap: 8,
    paddingRight: 16,
    marginBottom: 16,
  },
  filterChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.dark,
    borderColor: COLORS.dark,
  },
  filterText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  catCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingHorizontal: 16,
    paddingVertical: 15,
    ...SHADOWS.soft,
  },
  catCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  catText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  catTextActive: {
    color: COLORS.primaryDark,
  },
  resultsList: {
    gap: 10,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 12,
    ...SHADOWS.soft,
  },
  resultBody: {
    flex: 1,
  },
  resultName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  resultSub: {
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
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 14,
  },
  resetBtn: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  resetText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
});
