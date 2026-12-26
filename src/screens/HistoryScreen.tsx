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
import { useApp, useI18n } from '../context/AppContext';
import { useAppAlert } from '../context/AlertContext';
import { getHumanFoodById } from '../data/foods';
import { getPetIngredientById } from '../data/petIngredients';
import {
  getLocalizedHumanFood,
  getLocalizedPetIngredient,
} from '../data/localizedData';
import { CheckHistoryItem } from '../types/chewcheck';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;

type HistoryFilter = 'all' | 'human_food' | 'pet_label' | 'favorites';

export const HistoryScreen: React.FC<Props> = ({ navigation }) => {
  const { history, isFavorite, removeHistoryItem, clearHistory } = useApp();
  const { language, t, formatRelTime } = useI18n();
  const { showAlert } = useAppAlert();
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const FILTERS: { key: HistoryFilter; label: string }[] = [
    { key: 'all', label: t('filterAll') },
    { key: 'human_food', label: t('filterHumanFoods') },
    { key: 'pet_label', label: t('filterPetLabels') },
    { key: 'favorites', label: t('filterFavorites') },
  ];

  const items = useMemo(() => {
    return history.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'favorites') return isFavorite(item.kind, item.itemId);
      if (filter === 'human_food') {
        return item.kind === 'human_food' || item.kind === 'pet_ingredient';
      }
      return item.kind === 'pet_label';
    });
  }, [history, filter, isFavorite]);

  const handleClearAll = () => {
    if (history.length === 0) return;
    showAlert({
      title: t('clearHistoryTitle'),
      message: t('clearHistoryBody'),
      tone: 'danger',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        { text: t('clear'), style: 'destructive', onPress: clearHistory },
      ],
    });
  };

  const getLocalizedTitle = (item: CheckHistoryItem) => {
    if (item.kind === 'pet_label') return item.title;
    if (item.kind === 'pet_ingredient') {
      const base = getPetIngredientById(item.itemId);
      return base ? getLocalizedPetIngredient(base, language).name : item.title;
    }
    const baseFood = getHumanFoodById(item.itemId);
    return baseFood
      ? getLocalizedHumanFood(baseFood, language, t).name
      : item.title;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('historyTitle')}</Text>
          {history.length > 0 && (
            <Pressable onPress={handleClearAll}>
              <Text style={styles.clearText}>{t('clear')}</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="time-outline" size={32} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>
              {filter === 'favorites'
                ? t('noFavoritesTitle')
                : t('noHistoryTitle')}
            </Text>
            <Text style={styles.emptySub}>
              {filter === 'favorites' ? t('noFavoritesSub') : t('noHistorySub')}
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Scan', { mode: 'human' })}
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>{t('startACheck')}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((item) => {
              const meta = VERDICT_META[item.verdict];
              const fav = isFavorite(item.kind, item.itemId);
              const badgeText =
                item.kind === 'pet_label' && item.score !== undefined
                  ? `${item.score}/100`
                  : item.verdict === 'avoid'
                  ? t('verdictAvoid')
                  : item.verdict === 'caution'
                  ? t('verdictCaution')
                  : t('verdictSafe');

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
                          item.source === 'AI ANALYSIS'
                            ? 'AI ANALYSIS'
                            : item.source === 'QUICK CHECK'
                            ? 'QUICK CHECK'
                            : 'LOCAL REFERENCE',
                        photoUri: item.photoUri,
                        aiFood: item.aiFood,
                      });
                    }
                  }}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <View style={styles.iconBox}>
                    <Text style={styles.emoji}>
                      {item.emoji ?? (item.kind === 'pet_label' ? '🏷️' : '🍽️')}
                    </Text>
                  </View>
                  <View style={styles.body}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1}>
                        {getLocalizedTitle(item)}
                      </Text>
                      {fav && (
                        <Ionicons name="heart" size={14} color={COLORS.avoid} />
                      )}
                    </View>
                    <Text style={styles.meta} numberOfLines={1}>
                      {item.petName} • {formatRelTime(item.checkedAt)}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.badgeText, { color: meta.text }]}>
                      {badgeText}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => removeHistoryItem(item.id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={t('delete')}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={17}
                      color={COLORS.textMuted}
                    />
                  </Pressable>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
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
  clearText: { fontSize: 14, fontWeight: '700', color: COLORS.avoid },
  filterRow: { gap: 8, paddingRight: 16, marginBottom: 16 },
  chip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: COLORS.dark, borderColor: COLORS.dark },
  chipText: { fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: COLORS.white },
  list: { gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 13,
    gap: 11,
    ...SHADOWS.soft,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 19 },
  body: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, flexShrink: 1 },
  meta: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  badge: { borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  emptySub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  emptyBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
});
