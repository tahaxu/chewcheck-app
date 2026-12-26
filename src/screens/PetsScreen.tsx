import React, { useState } from 'react';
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
import { PetProfileModal } from '../components/PetProfileModal';
import {
  PetProfile,
  getAgeStageLabel,
  getSpeciesEmoji,
  getSpeciesLabel,
} from '../types/chewcheck';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Pets'>,
  NativeStackScreenProps<RootStackParamList>
>;

function formatWeightCap(weight: number, unit: 'lbs' | 'kg'): string {
  const num = Number.isInteger(weight)
    ? String(weight)
    : weight.toFixed(1).replace(/\.0$/, '');
  return `${num} ${unit === 'lbs' ? 'Lbs' : 'kg'}`;
}

export const PetsScreen: React.FC<Props> = ({ navigation }) => {
  const {
    pets,
    activePet,
    isPro,
    defaultWeightUnit,
    setActivePet,
    addPet,
    updatePet,
    deletePet,
  } = useApp();

  const displayPets = pets.length > 0 ? pets : [activePet];

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('edit');
  const [editingPet, setEditingPet] = useState<PetProfile | undefined>(
    undefined
  );

  const handleOpenAdd = () => {
    if (pets.length >= 1 && !isPro) {
      navigation.navigate('Paywall');
      return;
    }
    setModalMode('add');
    setEditingPet(undefined);
    setModalVisible(true);
  };

  const handleOpenEdit = (pet: PetProfile) => {
    setModalMode('edit');
    setEditingPet(pet);
    setModalVisible(true);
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
          <Text style={styles.title}>My Pets</Text>
          <Pressable
            onPress={handleOpenAdd}
            style={({ pressed }) => [
              styles.addPill,
              pressed && { opacity: 0.88 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Add Pet"
          >
            <Text style={styles.addPillText}>+ Add Pet</Text>
          </Pressable>
        </View>

        <View style={styles.list}>
          {displayPets.map((pet) => {
            const isActive = pet.id === activePet.id;
            const allergyCount = pet.allergies.filter(
              (a) => a.trim().toLowerCase() !== 'none / not sure'
            ).length;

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
                    <Text style={styles.name}>{pet.name}</Text>
                    <Text style={styles.meta}>
                      {getSpeciesLabel(pet.species)} •{' '}
                      {getAgeStageLabel(pet.ageStage, pet.species)} •{' '}
                      {formatWeightCap(pet.weight, pet.weightUnit)}
                    </Text>
                    <Text style={styles.allergiesMeta}>
                      {allergyCount === 0
                        ? 'No allergies tracked'
                        : `${allergyCount} ${
                            allergyCount === 1 ? 'allergy' : 'allergies'
                          } tracked`}
                    </Text>
                  </View>
                  {isActive && (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>Active</Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardActions}>
                  <Pressable
                    onPress={() => handleOpenEdit(pet)}
                    style={({ pressed }) => [
                      styles.editBtn,
                      pressed && { opacity: 0.82 },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${pet.name}`}
                  >
                    <Text style={styles.editBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(pet.id, pet.name)}
                    style={({ pressed }) => [
                      styles.deleteSquare,
                      pressed && { opacity: 0.8 },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${pet.name}`}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={COLORS.avoid}
                    />
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <PetProfileModal
        visible={modalVisible}
        mode={modalMode}
        initialPet={editingPet}
        defaultWeightUnit={defaultWeightUnit}
        onClose={() => setModalVisible(false)}
        onSave={(data) => {
          if (modalMode === 'edit' && editingPet) {
            updatePet(editingPet.id, data);
          } else {
            addPet(data, true);
          }
        }}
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
    paddingTop: 12,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  addPill: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  addPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  list: {
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADII.hero,
    padding: 16,
    gap: 14,
    ...SHADOWS.soft,
  },
  cardActive: {
    borderColor: COLORS.primary,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  meta: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  allergiesMeta: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  activeBadge: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  activeBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  editBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.sm,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  deleteSquare: {
    width: 44,
    backgroundColor: COLORS.avoidSoft,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
