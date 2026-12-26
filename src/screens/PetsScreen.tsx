import React from 'react';
import {
  Alert,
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
import { useApp } from '../context/AppContext';
import {
  formatWeight,
  getAgeStageLabel,
  getSpeciesEmoji,
  getSpeciesLabel,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Pets'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const PetsScreen: React.FC<Props> = ({ navigation }) => {
  const { pets, activePet, isPro, setActivePet, deletePet } = useApp();
  const displayPets = pets.length > 0 ? pets : [activePet];

  const handleAddPet = () => {
    if (pets.length >= 1 && !isPro) {
      navigation.navigate('Paywall');
      return;
    }
    navigation.navigate('OnboardingPetSpecies', { mode: 'add' });
  };

  const handleDelete = (petId: string, petName: string) => {
    if (pets.length <= 1) {
      Alert.alert(
        'Cannot Delete Pet',
        'ChewCheck needs at least one active pet profile to tailor safety rules.'
      );
      return;
    }
    Alert.alert(
      `Remove ${petName}?`,
      'This deletes the saved profile from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deletePet(petId),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Pets</Text>
          <Pressable
            onPress={handleAddPet}
            style={({ pressed }) => [
              styles.addPill,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.addPillText}>Add Pet</Text>
          </Pressable>
        </View>

        <View style={styles.list}>
          {displayPets.map((pet) => {
            const isActive = pet.id === activePet.id;
            const visibleAllergies = pet.allergies.filter(
              (a) => a !== 'None / Not Sure'
            );
            return (
              <Pressable
                key={pet.id}
                onPress={() => setActivePet(pet.id)}
                style={[styles.card, isActive && styles.cardActive]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.emoji}>
                      {getSpeciesEmoji(pet.species)}
                    </Text>
                  </View>
                  <View style={styles.info}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name}>{pet.name}</Text>
                      {isActive && (
                        <View style={styles.activeBadge}>
                          <Text style={styles.activeBadgeText}>ACTIVE</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.meta}>
                      {getSpeciesLabel(pet.species)} •{' '}
                      {getAgeStageLabel(pet.ageStage, pet.species)} •{' '}
                      {formatWeight(pet.weight, pet.weightUnit)}
                      {pet.breed ? ` • ${pet.breed}` : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.tagsWrap}>
                  {visibleAllergies.length > 0 ? (
                    visibleAllergies.map((a) => (
                      <View key={a} style={styles.allergyTag}>
                        <Text style={styles.allergyText}>⚠ {a}</Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.cleanTag}>
                      <Text style={styles.cleanText}>No allergies listed</Text>
                    </View>
                  )}
                  {pet.tags.map((t) => (
                    <View key={t} style={styles.healthTag}>
                      <Text style={styles.healthText}>{t}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.cardActions}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('OnboardingPetSpecies', {
                        mode: 'edit',
                        editPetId: pet.id,
                      })
                    }
                    style={styles.actionBtn}
                  >
                    <Ionicons
                      name="create-outline"
                      size={16}
                      color={COLORS.text}
                    />
                    <Text style={styles.actionText}>Edit</Text>
                  </Pressable>
                  {pets.length > 1 && (
                    <Pressable
                      onPress={() => handleDelete(pet.id, pet.name)}
                      style={styles.actionBtnDanger}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color={COLORS.avoid}
                      />
                      <Text style={styles.actionTextDanger}>Remove</Text>
                    </Pressable>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {!isPro && (
          <Pressable
            onPress={() => navigation.navigate('Paywall')}
            style={styles.proCard}
          >
            <View style={styles.proIcon}>
              <Ionicons name="sparkles" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.proBody}>
              <Text style={styles.proTitle}>Unlock Multi-Pet Profiles</Text>
              <Text style={styles.proSub}>
                Track dogs &amp; cats with custom allergies under ChewCheck Pro.
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.primaryDark}
            />
          </Pressable>
        )}
      </ScrollView>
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
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addPillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  list: {
    gap: 12,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.hero,
    padding: 16,
    gap: 12,
    ...SHADOWS.soft,
  },
  cardActive: {
    borderColor: COLORS.primary,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1.5,
    borderColor: COLORS.primaryRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 26,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  activeBadge: {
    backgroundColor: COLORS.primaryPill,
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  meta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  allergyTag: {
    backgroundColor: COLORS.avoidSoft,
    borderWidth: 1,
    borderColor: COLORS.avoidBorder,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  allergyText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.avoidText,
  },
  cleanTag: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cleanText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  healthTag: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  healthText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceMuted,
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  actionBtnDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.avoidSoft,
    borderRadius: RADII.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionTextDanger: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.avoid,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryRing,
    borderRadius: RADII.card,
    padding: 15,
  },
  proIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBody: {
    flex: 1,
  },
  proTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  proSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
