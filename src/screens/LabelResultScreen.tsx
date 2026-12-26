import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { ScoreRing } from '../components/ScoreRing';
import { COLORS, RADII, SHADOWS, VERDICT_META } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LabelResult'>;

export const LabelResultScreen: React.FC<Props> = ({ navigation, route }) => {
  const { result } = route.params;
  const { isFavorite, toggleFavorite } = useApp();
  const meta = VERDICT_META[result.verdict];
  const favorited = isFavorite('pet_label', result.id);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.roundBtn}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerLabel}>LABEL SCORE RESULT</Text>
        <Pressable
          onPress={() => toggleFavorite('pet_label', result.id)}
          style={styles.roundBtn}
          accessibilityRole="button"
          accessibilityLabel="Toggle favorite"
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={20}
            color={favorited ? COLORS.avoid : COLORS.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, { backgroundColor: meta.color }]}>
          <ScoreRing score={result.score} size={96} strokeWidth={9} color="#FFFFFF" />
          <View style={styles.heroInfo}>
            <Text style={styles.heroKicker}>FOR {result.petName.toUpperCase()}</Text>
            <Text style={styles.heroTitle}>{result.productName}</Text>
            <Text style={styles.heroSummary}>{result.summary}</Text>
          </View>
        </View>

        {result.allergenAlerts.length > 0 && (
          <View style={styles.allergenCard}>
            <View style={styles.allergenHeader}>
              <Ionicons name="alert-circle" size={20} color={COLORS.avoid} />
              <Text style={styles.allergenTitle}>
                Allergen Alert for {result.petName}
              </Text>
            </View>
            {result.allergenAlerts.map((alert) => (
              <Text key={alert.allergen} style={styles.allergenRow}>
                • <Text style={{ fontWeight: '800' }}>{alert.allergen}:</Text>{' '}
                {alert.ingredients.join(', ')}
              </Text>
            ))}
          </View>
        )}

        <Text style={styles.sectionLabel}>
          INGREDIENT BREAKDOWN ({result.ingredients.length})
        </Text>

        <View style={styles.list}>
          {result.ingredients.map((item, idx) => {
            const m = VERDICT_META[item.verdict];
            return (
              <Pressable
                key={`${item.rawName}-${idx}`}
                disabled={!item.matchedIngredient}
                onPress={() => {
                  if (item.matchedIngredient) {
                    navigation.navigate('HumanFoodResult', {
                      itemType: 'pet_ingredient',
                      itemId: item.matchedIngredient.id,
                      source: 'LOCAL REFERENCE',
                    });
                  }
                }}
                style={styles.ingCard}
              >
                <View style={styles.ingHeader}>
                  <Text style={styles.ingName}>{item.rawName}</Text>
                  <View style={[styles.pill, { backgroundColor: m.bg }]}>
                    <Text style={[styles.pillText, { color: m.text }]}>
                      {item.allergenMatch ? 'ALLERGEN' : m.badge}
                    </Text>
                  </View>
                </View>
                <Text style={styles.ingNote}>{item.note}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryText}>Back to Home</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Scan', { mode: 'label' })}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryText}>Scan Another</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 28,
    gap: 12,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: RADII.hero,
    padding: 18,
    ...SHADOWS.card,
  },
  heroInfo: {
    flex: 1,
  },
  heroKicker: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.86)',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  heroSummary: {
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.92)',
  },
  allergenCard: {
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.card,
    padding: 15,
    gap: 6,
  },
  allergenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  allergenTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.avoidText,
  },
  allergenRow: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.avoidText,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginTop: 4,
  },
  list: {
    gap: 10,
  },
  ingCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 14,
    ...SHADOWS.soft,
  },
  ingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 5,
  },
  ingName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  pill: {
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  ingNote: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.button,
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.white,
  },
});
