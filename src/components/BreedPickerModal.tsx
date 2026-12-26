import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PetSpecies } from '../types/chewcheck';
import { getBreedsForSpecies } from '../data/breeds';
import { useI18n } from '../context/AppContext';
import { getLocalizedSpeciesLabel } from '../i18n/translations';
import { COLORS, RADII } from '../theme/theme';

interface BreedPickerModalProps {
  visible: boolean;
  species: PetSpecies;
  selectedBreed?: string;
  onSelect: (breed: string) => void;
  onClose: () => void;
}

export const BreedPickerModal: React.FC<BreedPickerModalProps> = ({
  visible,
  species,
  selectedBreed,
  onSelect,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const allBreeds = useMemo(() => getBreedsForSpecies(species), [species]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allBreeds;
    return allBreeds.filter((b) => b.toLowerCase().includes(q));
  }, [allBreeds, query]);

  const handleChoose = (breed: string) => {
    onSelect(breed);
    setQuery('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdropTap} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('selectBreedTitle', {
                species: getLocalizedSpeciesLabel(species, t),
              })}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
            >
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('breedSearchPlaceholder')}
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              returnKeyType="done"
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
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {query.trim().length > 0 &&
              !allBreeds.some(
                (b) => b.toLowerCase() === query.trim().toLowerCase()
              ) && (
                <Pressable
                  onPress={() => handleChoose(query.trim())}
                  style={styles.optionRow}
                >
                  <Text style={styles.customText}>
                    {t('useCustomBreed', { breed: query.trim() })}
                  </Text>
                  <Ionicons
                    name="add-circle"
                    size={20}
                    color={COLORS.primary}
                  />
                </Pressable>
              )}

            <Pressable
              onPress={() => handleChoose('')}
              style={styles.optionRow}
            >
              <Text style={styles.clearText}>{t('skipNotSpecified')}</Text>
              {!selectedBreed && (
                <Ionicons name="checkmark" size={20} color={COLORS.primary} />
              )}
            </Pressable>

            {filtered.map((breed) => {
              const active = selectedBreed === breed;
              return (
                <Pressable
                  key={breed}
                  onPress={() => handleChoose(breed)}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      active && styles.optionTextActive,
                    ]}
                  >
                    {breed}
                  </Text>
                  {active && (
                    <Ionicons
                      name="checkmark"
                      size={20}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '78%',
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
    fontSize: 18,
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  list: {
    marginBottom: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: RADII.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceMuted,
  },
  optionRowActive: {
    backgroundColor: COLORS.primarySoft,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.text,
  },
  optionTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  customText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  clearText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});
