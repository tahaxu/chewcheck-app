import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useApp, useI18n } from '../context/AppContext';
import { useAppAlert } from '../context/AlertContext';
import { HUMAN_FOODS, buildPersonalizedFoodRule } from '../data/foods';
import { HUMAN_FOODS_TR } from '../data/foods.tr';
import { PET_INGREDIENTS } from '../data/petIngredients';
import { PET_INGREDIENTS_TR } from '../data/petIngredients.tr';
import {
  getLocalizedHumanFood,
  getLocalizedPetIngredient,
} from '../data/localizedData';
import { getLocalizedCategoryLabel } from '../i18n/translations';
import {
  analyzeFoodTextWithAI,
  getGeminiErrorMessage,
} from '../services/geminiService';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import {
  BROWSE_CATEGORIES,
  BrowseCategory,
  FREE_SEARCH_LIMIT,
  HumanFoodItem,
  Verdict,
  getSpeciesEmoji,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FilterKey = 'all' | 'human' | 'pet' | 'safe' | 'caution' | 'avoid';

interface UnifiedEntry {
  key: string;
  itemType: 'human_food' | 'pet_ingredient';
  id: string;
  name: string;
  subtitle: string;
  category: string;
  localizedCategory: string;
  keywords: string[];
  verdict: Verdict;
  aiFood?: HumanFoodItem;
}

export const SearchScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    pets,
    activePet,
    aiFoods,
    isPro,
    remainingSearches,
    canPerformSearch,
    consumeSearchQuery,
    saveAiFood,
    setActivePet,
    recordHumanFoodCheck,
    recordPetIngredientCheck,
  } = useApp();
  const { language, t } = useI18n();
  const { showAlert } = useAppAlert();

  const [query, setQuery] = useState(route.params?.initialQuery ?? '');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedCategory, setSelectedCategory] =
    useState<BrowseCategory | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [aiSearching, setAiSearching] = useState(false);
  const aiAbortRef = useRef<AbortController | null>(null);
  const aiReqIdRef = useRef(0);

  useFocusEffect(
    useCallback(() => {
      return () => {
        aiReqIdRef.current += 1;
        if (aiAbortRef.current) {
          aiAbortRef.current.abort();
          aiAbortRef.current = null;
        }
        setAiSearching(false);
      };
    }, [])
  );

  const routeInitialQuery = route.params?.initialQuery;
  const [prevRouteQuery, setPrevRouteQuery] = useState(routeInitialQuery);
  if (routeInitialQuery !== prevRouteQuery) {
    setPrevRouteQuery(routeInitialQuery);
    if (routeInitialQuery !== undefined) {
      setQuery(routeInitialQuery);
    }
  }

  const FILTERS: { key: FilterKey; label: string }[] = [
    { key: 'all', label: t('filterAll') },
    { key: 'human', label: t('filterHumanFoods') },
    { key: 'pet', label: t('filterPetIngredients') },
    { key: 'safe', label: t('filterSafe') },
    { key: 'caution', label: t('filterCaution') },
    { key: 'avoid', label: t('filterAvoid') },
  ];

  const categoryLabel = (cat: BrowseCategory) =>
    getLocalizedCategoryLabel(cat, t);

  const allEntries = useMemo<UnifiedEntry[]>(() => {
    const aiEntries: UnifiedEntry[] = aiFoods.map((food) => {
      const rule = buildPersonalizedFoodRule(food, activePet, t);
      const locCat = getLocalizedCategoryLabel(food.category, t);
      return {
        key: `ai:${food.id}`,
        itemType: 'human_food',
        id: food.id,
        name: food.name,
        subtitle: `${t('aiAnalysisBadge')} • ${locCat}`,
        category: food.category,
        localizedCategory: locCat,
        keywords: food.keywords,
        verdict: rule.verdict,
        aiFood: food,
      };
    });

    const humanEntries: UnifiedEntry[] = HUMAN_FOODS.map((food) => {
      const localized = getLocalizedHumanFood(food, language, t);
      const trItem = HUMAN_FOODS_TR[food.id];
      const rule = buildPersonalizedFoodRule(localized, activePet, t);
      const locCat = getLocalizedCategoryLabel(food.category, t);
      const keywords = Array.from(
        new Set([
          ...food.keywords,
          food.name,
          food.shortName,
          ...(trItem ? [trItem.name, trItem.shortName, ...trItem.keywords] : []),
        ])
      );
      return {
        key: `h:${food.id}`,
        itemType: 'human_food',
        id: food.id,
        name: localized.name,
        subtitle: `${t('humanFoodLabel')} • ${locCat}`,
        category: food.category,
        localizedCategory: locCat,
        keywords,
        verdict: rule.verdict,
      };
    });

    const petEntries: UnifiedEntry[] = PET_INGREDIENTS.map((ing) => {
      const localized = getLocalizedPetIngredient(ing, language);
      const trItem = PET_INGREDIENTS_TR[ing.id];
      const locCat = getLocalizedCategoryLabel(ing.category, t);
      const keywords = Array.from(
        new Set([
          ...ing.keywords,
          ing.name,
          ...(trItem ? [trItem.name, ...trItem.keywords] : []),
        ])
      );
      return {
        key: `p:${ing.id}`,
        itemType: 'pet_ingredient',
        id: ing.id,
        name: localized.name,
        subtitle: `${t('petIngredientLabel')} • ${locCat}`,
        category: ing.category,
        localizedCategory: locCat,
        keywords,
        verdict: ing.verdict,
      };
    });

    return [...aiEntries, ...humanEntries, ...petEntries];
  }, [activePet, aiFoods, language, t]);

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
        item.localizedCategory.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [allEntries, filter, query, selectedCategory]);

  const ensureSearchQuota = (): boolean => {
    if (isPro || canPerformSearch) return true;
    showAlert({
      title: t('limitSearchReachedTitle'),
      message: t('limitSearchReachedBody'),
      tone: 'pro',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('upgradeToPro'),
          onPress: () => navigation.navigate('Paywall'),
        },
      ],
    });
    return false;
  };

  const runAiSearch = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (q.length < 2 || aiSearching) return;
    if (!ensureSearchQuota()) return;

    Keyboard.dismiss();
    const reqId = ++aiReqIdRef.current;
    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiSearching(true);
    try {
      const res = await analyzeFoodTextWithAI({
        query: q,
        pet: activePet,
        language,
        t,
        signal: controller.signal,
      });
      if (reqId !== aiReqIdRef.current) return;
      if (!res.ok) {
        if (res.error.kind === 'aborted') return;
        showAlert({
          title: t('errorTitle'),
          message: getGeminiErrorMessage(res.error, t),
          tone: res.error.kind === 'rate_limited' ? 'warning' : 'danger',
        });
        return;
      }
      if (!res.valid) {
        showAlert({
          title: t('invalidSearchTitle'),
          message: res.reason,
          tone: 'warning',
        });
        return;
      }
      consumeSearchQuery();
      saveAiFood(res.food);
      recordHumanFoodCheck(res.food, activePet, 'AI ANALYSIS');
      aiReqIdRef.current += 1;
      aiAbortRef.current = null;
      setAiSearching(false);
      navigation.navigate('HumanFoodResult', {
        itemType: 'human_food',
        itemId: res.food.id,
        source: 'AI ANALYSIS',
        aiFood: res.food,
      });
    } finally {
      if (reqId === aiReqIdRef.current) {
        aiAbortRef.current = null;
        setAiSearching(false);
      }
    }
  };

  const handleSearchSubmit = () => {
    const q = query.trim();
    if (q.length < 2) return;
    if (filtered.length === 0) {
      runAiSearch(q);
      return;
    }
    Keyboard.dismiss();
  };

  const handleOpenEntry = (entry: UnifiedEntry) => {
    if (!ensureSearchQuota()) return;
    if (!isPro) {
      consumeSearchQuery();
    }
    if (entry.itemType === 'human_food') {
      const food =
        entry.aiFood ?? HUMAN_FOODS.find((f) => f.id === entry.id);
      if (food) {
        recordHumanFoodCheck(
          food,
          activePet,
          entry.aiFood ? 'AI ANALYSIS' : 'LOCAL REFERENCE'
        );
      }
    } else {
      const ing = PET_INGREDIENTS.find((i) => i.id === entry.id);
      if (ing) recordPetIngredientCheck(ing, activePet);
    }
    navigation.navigate('HumanFoodResult', {
      itemType: entry.itemType,
      itemId: entry.id,
      source: entry.aiFood ? 'AI ANALYSIS' : 'LOCAL REFERENCE',
      aiFood: entry.aiFood,
    });
  };

  const handleAddPet = () => {
    if (pets.length >= 1 && !isPro) {
      navigation.navigate('Paywall');
      return;
    }
    navigation.navigate('OnboardingPetSpecies', { mode: 'add' });
  };

  const verdictLabel = (v: Verdict) => {
    if (v === 'avoid') return t('verdictAvoid');
    if (v === 'caution') return t('verdictCaution');
    return t('verdictSafe');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('searchTitle')}</Text>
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

        {!isPro && (
          <Pressable
            onPress={() => navigation.navigate('Paywall')}
            style={styles.quotaBanner}
          >
            <Ionicons name="search" size={14} color={COLORS.primaryDark} />
            <Text style={styles.quotaText}>
              {t('freeSearchesLeft', {
                left: remainingSearches,
                total: FREE_SEARCH_LIMIT,
              })}
            </Text>
          </Pressable>
        )}

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            onSubmitEditing={handleSearchSubmit}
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
                style={[styles.filterChip, active && styles.filterChipActive]}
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

        {/* AI Search Card when query is typed */}
        {query.trim().length >= 2 && (
          <Pressable
            onPress={() => runAiSearch(query)}
            disabled={aiSearching}
            style={({ pressed }) => [
              styles.aiCard,
              pressed && { opacity: 0.9 },
            ]}
          >
            <View style={styles.aiIconCircle}>
              {aiSearching ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Ionicons name="sparkles" size={18} color={COLORS.white} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.aiTitle}>
                {aiSearching
                  ? t('analyzingSearch', { query: query.trim() })
                  : t('askAiTitle', { query: query.trim() })}
              </Text>
              <Text style={styles.aiSub}>{t('askAiSub')}</Text>
            </View>
            {!aiSearching && (
              <Ionicons
                name="arrow-forward"
                size={18}
                color={COLORS.primaryDark}
              />
            )}
          </Pressable>
        )}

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
                style={[styles.catCard, active && styles.catCardActive]}
              >
                <Text
                  style={[styles.catText, active && styles.catTextActive]}
                >
                  {categoryLabel(cat)}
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
            <Text style={styles.emptyTitle}>{t('noMatchesTitle')}</Text>
            <Text style={styles.emptySub}>{t('noMatchesSub')}</Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setFilter('all');
                setSelectedCategory(null);
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetText}>{t('resetFilters')}</Text>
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
                    style={[styles.verdictPill, { backgroundColor: meta.bg }]}
                  >
                    <Text style={[styles.verdictText, { color: meta.text }]}>
                      {verdictLabel(entry.verdict)}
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
    marginBottom: 10,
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
  quotaBanner: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryRing,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 12,
  },
  quotaText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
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
    marginBottom: 14,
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
  aiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1.5,
    borderColor: COLORS.primaryRing,
    borderRadius: RADII.card,
    padding: 14,
    marginBottom: 14,
  },
  aiIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  aiSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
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
