import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
import { QUICK_CHECK_IDS, getHumanFoodById } from '../data/foods';
import { getPetIngredientById } from '../data/petIngredients';
import {
  getLocalizedHumanFood,
  getLocalizedPetIngredient,
} from '../data/localizedData';
import { getLocalizedCategoryLabel } from '../i18n/translations';
import { PetSwitcherModal } from '../components/PetSwitcherModal';
import {
  CheckHistoryItem,
  FREE_FOOD_CHECK_LIMIT,
  getSpeciesEmoji,
} from '../types/chewcheck';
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
    remainingFoodChecks,
    canPerformFoodCheck,
    consumeFoodCheck,
    setActivePet,
    recordHumanFoodCheck,
  } = useApp();
  const { language, t, formatRelTime } = useI18n();
  const { showAlert } = useAppAlert();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const quickCheckLockRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      quickCheckLockRef.current = false;
    }, [])
  );

  const quickFoods = useMemo(
    () =>
      QUICK_CHECK_IDS.map((id) => getHumanFoodById(id))
        .filter((f): f is NonNullable<typeof f> => Boolean(f))
        .map((f) => getLocalizedHumanFood(f, language, t)),
    [language, t]
  );

  const recentChecks = useMemo(() => history.slice(0, 5), [history]);

  const handleQuickCheck = (foodId: string) => {
    if (quickCheckLockRef.current) return;
    if (!isPro && !canPerformFoodCheck) {
      showAlert({
        title: t('limitFoodReachedTitle'),
        message: t('limitFoodReachedBody'),
        tone: 'pro',
        buttons: [
          { text: t('cancel'), style: 'cancel' },
          {
            text: t('upgradeToPro'),
            onPress: () => navigation.navigate('Paywall'),
          },
        ],
      });
      return;
    }
    const food = getHumanFoodById(foodId);
    if (!food) return;
    quickCheckLockRef.current = true;
    consumeFoodCheck();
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

  const verdictLabel = (v: 'safe' | 'caution' | 'avoid') => {
    if (v === 'avoid') return t('verdictAvoid');
    if (v === 'caution') return t('verdictCaution');
    return t('verdictSafe');
  };

  const getHistoryDisplay = (item: CheckHistoryItem) => {
    if (item.kind === 'pet_label') {
      return {
        title: item.title,
        subtitle:
          item.score !== undefined
            ? t('historyLabelSubtitle', { score: item.score })
            : t('labelScanBadge'),
      };
    }
    if (item.kind === 'pet_ingredient') {
      const base = getPetIngredientById(item.itemId);
      if (base) {
        const loc = getLocalizedPetIngredient(base, language);
        return {
          title: loc.name,
          subtitle: `${t('petIngredientLabel')} • ${getLocalizedCategoryLabel(
            base.category,
            t
          )}`,
        };
      }
      return { title: item.title, subtitle: t('petIngredientLabel') };
    }
    const baseFood = getHumanFoodById(item.itemId);
    if (baseFood) {
      const loc = getLocalizedHumanFood(baseFood, language, t);
      return {
        title: loc.name,
        subtitle:
          item.source === 'AI ANALYSIS'
            ? t('aiAnalysisBadge')
            : t('humanFoodLabel'),
      };
    }
    return {
      title: item.title,
      subtitle:
        item.source === 'AI ANALYSIS'
          ? t('aiAnalysisBadge')
          : t('humanFoodLabel'),
    };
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

          <View style={styles.topRightRow}>
            {!isPro && (
              <Pressable
                onPress={() => navigation.navigate('Paywall')}
                style={styles.quotaPill}
              >
                <Ionicons name="sparkles" size={12} color={COLORS.primaryDark} />
                <Text style={styles.quotaText}>
                  {remainingFoodChecks}/{FREE_FOOD_CHECK_LIMIT}
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => navigation.navigate('Settings')}
              style={({ pressed }) => [
                styles.settingsBtn,
                pressed && { opacity: 0.8 },
              ]}
              accessibilityLabel={t('settingsTitle')}
            >
              <Ionicons
                name="settings-outline"
                size={20}
                color={COLORS.textSecondary}
              />
            </Pressable>
          </View>
        </View>

        {/* Search Bar Trigger */}
        <Pressable
          onPress={() => navigation.navigate('Search')}
          style={({ pressed }) => [
            styles.searchBar,
            pressed && { backgroundColor: COLORS.surfaceSubtle },
          ]}
        >
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.searchPlaceholder} numberOfLines={1}>
            {t('searchBarPlaceholder', { name: activePet.name })}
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
          >
            <View style={[styles.actionIconBox, styles.iconTeal]}>
              <Text style={styles.actionEmoji}>🥑</Text>
            </View>
            <Text style={styles.actionTitle}>{t('checkHumanFood')}</Text>
            <Text style={styles.actionSubTeal}>{t('photoOrQuickCheck')}</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Scan', { mode: 'label' })}
            style={({ pressed }) => [
              styles.actionCard,
              styles.actionCardDark,
              pressed && { opacity: 0.92, transform: [{ scale: 0.985 }] },
            ]}
          >
            <View style={[styles.actionIconBox, styles.iconDark]}>
              <Text style={styles.actionEmoji}>🏷️</Text>
            </View>
            <Text style={styles.actionTitle}>{t('scanFoodLabel')}</Text>
            <Text style={styles.actionSubDark}>{t('scoreAndAllergenAlert')}</Text>
          </Pressable>
        </View>

        {/* Quick Checks */}
        <Text style={styles.sectionLabel}>{t('quickChecks')}</Text>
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

        {/* Emergency Banner */}
        <Pressable
          onPress={() => navigation.navigate('EmergencyInfo')}
          style={({ pressed }) => [
            styles.emergencyCard,
            pressed && { opacity: 0.88 },
          ]}
        >
          <Ionicons
            name="warning-outline"
            size={21}
            color={COLORS.avoidText}
          />
          <View style={styles.emergencyBody}>
            <Text style={styles.emergencyTitle}>{t('toxicBannerTitle')}</Text>
            <Text style={styles.emergencySub}>{t('toxicBannerSub')}</Text>
          </View>
          <Ionicons name="arrow-forward" size={18} color={COLORS.avoidText} />
        </Pressable>

        {/* Recent Checks */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionLabelInline}>{t('recentChecks')}</Text>
          <Pressable onPress={() => navigation.navigate('History')}>
            <Text style={styles.seeAll}>{t('seeAll')}</Text>
          </Pressable>
        </View>

        {recentChecks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('emptyRecent')}</Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recentChecks.map((item) => {
              const meta = VERDICT_META[item.verdict];
              const disp = getHistoryDisplay(item);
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
                      {disp.title}
                    </Text>
                    <Text style={styles.recentMeta} numberOfLines={1}>
                      {disp.subtitle} • {formatRelTime(item.checkedAt)}
                    </Text>
                  </View>
                  <View
                    style={[styles.verdictPill, { backgroundColor: meta.bg }]}
                  >
                    <Text style={[styles.verdictText, { color: meta.text }]}>
                      {item.kind === 'pet_label' && item.score !== undefined
                        ? `${item.score}/100`
                        : verdictLabel(item.verdict)}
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
  safe: { flex: 1, backgroundColor: COLORS.bg },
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
  topRightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quotaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryRing,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  quotaText: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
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
    maxWidth: '62%',
    ...SHADOWS.soft,
  },
  petPillEmoji: { fontSize: 17 },
  petPillName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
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
  searchPlaceholder: { flex: 1, fontSize: 15, color: COLORS.textSecondary },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  actionCard: {
    flex: 1,
    borderRadius: RADII.hero,
    padding: 16,
    minHeight: 156,
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  actionCardTeal: { backgroundColor: COLORS.primary },
  actionCardDark: { backgroundColor: COLORS.dark },
  actionIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  iconTeal: { backgroundColor: 'rgba(255,255,255,0.18)' },
  iconDark: { backgroundColor: 'rgba(255,255,255,0.12)' },
  actionEmoji: { fontSize: 22 },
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
  quickRow: { gap: 9, paddingRight: 16, marginBottom: 20 },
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
  quickEmoji: { fontSize: 15 },
  quickText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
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
  emergencyBody: { flex: 1 },
  emergencyTitle: { fontSize: 14, fontWeight: '700', color: COLORS.avoidText },
  emergencySub: { fontSize: 12.5, color: '#B91C1C', marginTop: 2 },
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
  seeAll: { fontSize: 13.5, fontWeight: '700', color: COLORS.primary },
  recentList: { gap: 10 },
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
  recentEmoji: { fontSize: 20 },
  recentBody: { flex: 1 },
  recentTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  recentMeta: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  verdictPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  verdictText: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.3 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
