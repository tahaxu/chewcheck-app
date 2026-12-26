import React, { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { HUMAN_FOODS, findHumanFoodByText } from '../data/foods';
import { SAMPLE_PET_LABELS, analyzePetFoodLabel } from '../data/petIngredients';
import { COLORS, RADII, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Scan'>;

export const ScanScreen: React.FC<Props> = ({ navigation, route }) => {
  const { activePet, recordHumanFoodCheck, recordLabelCheck } = useApp();
  const [mode, setMode] = useState<'human' | 'label'>(
    route.params?.mode ?? 'human'
  );
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [foodQuery, setFoodQuery] = useState('');
  const [productName, setProductName] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [capturedPhotoNote, setCapturedPhotoNote] = useState<string | null>(null);

  const handleAnalyzeFood = (raw?: string) => {
    const query = (raw ?? foodQuery).trim();
    if (!query) {
      Alert.alert(
        'Enter a food name',
        'Type a human food such as chocolate, grapes, avocado, or cheese to check instantly.'
      );
      return;
    }
    const found = findHumanFoodByText(query);
    if (!found) {
      Alert.alert(
        'Not in offline library yet',
        `"${query}" wasn't matched in the current offline list. Try searching similar foods in Search.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Search',
            onPress: () =>
              navigation.navigate('MainTabs', {
                screen: 'Search',
              }),
          },
        ]
      );
      return;
    }
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleAnalyzeLabel = (
    customIngredients?: string,
    customTitle?: string
  ) => {
    const text = (customIngredients ?? ingredientsText).trim();
    if (text.length < 4) {
      Alert.alert(
        'Paste ingredients',
        'Enter or paste a pet food ingredient list separated by commas, or tap a sample label below.'
      );
      return;
    }
    const result = analyzePetFoodLabel(
      text,
      activePet,
      customTitle ?? productName
    );
    if (result.ingredients.length === 0) {
      Alert.alert(
        'No ingredients detected',
        'Please separate ingredients with commas (e.g., Deboned Chicken, Sweet Potato, Taurine).'
      );
      return;
    }
    recordLabelCheck(result);
    navigation.navigate('LabelResult', { result });
  };

  const handleTakePhoto = async () => {
    try {
      if (!permission?.granted) {
        const res = await requestPermission();
        if (!res.granted) {
          Alert.alert(
            'Camera Permission Needed',
            'Enable camera access in your device settings to capture food or label photos.'
          );
          return;
        }
      }
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
        if (photo?.uri) {
          setCapturedPhotoNote(
            mode === 'human'
              ? 'Photo captured! Confirm or type the food name below to check offline safety rules.'
              : 'Label photo captured! Paste the ingredient text below or choose a sample label to score it 0–100.'
          );
        }
      }
    } catch {
      Alert.alert(
        'Camera Unavailable',
        'Live camera capture is unavailable on this device/simulator. Use the gallery picker or quick text check below.'
      );
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Photos Permission Needed',
          'Enable photo library access to select food or label images.'
        );
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!picked.canceled && picked.assets?.length > 0) {
        setCapturedPhotoNote(
          mode === 'human'
            ? 'Image selected! Confirm or type the food name below for instant offline safety guidance.'
            : 'Label image selected! Enter or paste the ingredient list below to run allergen matching.'
        );
      }
    } catch {
      Alert.alert('Gallery Error', 'Could not open the photo library.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.roundBtn}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={22} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>
            {mode === 'human' ? 'Check Human Food' : 'Scan Food Label'}
          </Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Mode Segmented Toggle */}
        <View style={styles.modeWrap}>
          <View style={styles.modeBar}>
            <Pressable
              onPress={() => {
                setMode('human');
                setCapturedPhotoNote(null);
              }}
              style={[
                styles.modeBtn,
                mode === 'human' && styles.modeBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  mode === 'human' && styles.modeTextActive,
                ]}
              >
                🥑 Human Food
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMode('label');
                setCapturedPhotoNote(null);
              }}
              style={[
                styles.modeBtn,
                mode === 'label' && styles.modeBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  mode === 'label' && styles.modeTextActive,
                ]}
              >
                🏷️ Pet Food Label
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Camera Preview / Permission Card */}
          <View style={styles.cameraCard}>
            {Platform.OS !== 'web' && permission?.granted ? (
              <CameraView
                ref={cameraRef}
                style={styles.cameraView}
                facing="back"
              >
                <View style={styles.viewfinderFrame}>
                  <Text style={styles.frameHint}>
                    {mode === 'human'
                      ? 'Frame the food item clearly'
                      : 'Align the Ingredients list inside frame'}
                  </Text>
                </View>
              </CameraView>
            ) : (
              <View style={styles.cameraPlaceholder}>
                <View style={styles.cameraIconCircle}>
                  <Ionicons
                    name="camera-outline"
                    size={28}
                    color={COLORS.primary}
                  />
                </View>
                <Text style={styles.camTitle}>
                  {Platform.OS === 'web'
                    ? 'Quick Offline Checker'
                    : 'Enable Camera Scanning'}
                </Text>
                <Text style={styles.camSub}>
                  {Platform.OS === 'web'
                    ? 'Type a food or paste a label ingredient list below.'
                    : 'Take a photo or pick from your gallery. Cloud AI OCR screens can be wired in next.'}
                </Text>
                {Platform.OS !== 'web' && (
                  <Pressable
                    onPress={requestPermission}
                    style={styles.allowBtn}
                  >
                    <Text style={styles.allowBtnText}>Allow Camera Access</Text>
                  </Pressable>
                )}
              </View>
            )}

            <View style={styles.camActions}>
              <Pressable onPress={handlePickGallery} style={styles.camActionBtn}>
                <Ionicons
                  name="images-outline"
                  size={18}
                  color={COLORS.text}
                />
                <Text style={styles.camActionText}>Gallery</Text>
              </Pressable>
              <Pressable
                onPress={handleTakePhoto}
                style={[styles.camActionBtn, styles.captureBtn]}
              >
                <Ionicons name="camera" size={18} color={COLORS.white} />
                <Text style={styles.captureBtnText}>Capture</Text>
              </Pressable>
            </View>
          </View>

          {capturedPhotoNote && (
            <View style={styles.noteBanner}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={COLORS.primaryDark}
              />
              <Text style={styles.noteText}>{capturedPhotoNote}</Text>
            </View>
          )}

          {mode === 'human' ? (
            <View style={styles.panelCard}>
              <Text style={styles.panelLabel}>QUICK FOOD CHECK</Text>
              <Text style={styles.panelTitle}>
                What are you checking for {activePet.name}?
              </Text>
              <TextInput
                value={foodQuery}
                onChangeText={setFoodQuery}
                placeholder="e.g., chocolate, grapes, cheese, salmon..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                returnKeyType="search"
                onSubmitEditing={() => handleAnalyzeFood()}
              />
              <Pressable
                onPress={() => handleAnalyzeFood()}
                style={styles.submitBtn}
              >
                <Text style={styles.submitBtnText}>Check Safety</Text>
              </Pressable>

              <Text style={[styles.panelLabel, { marginTop: 18 }]}>
                POPULAR ITEMS
              </Text>
              <View style={styles.popularWrap}>
                {HUMAN_FOODS.slice(0, 8).map((food) => (
                  <Pressable
                    key={food.id}
                    onPress={() => handleAnalyzeFood(food.shortName)}
                    style={styles.popularChip}
                  >
                    <Text style={styles.popularText}>
                      {food.emoji} {food.shortName}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.panelCard}>
              <Text style={styles.panelLabel}>PET FOOD LABEL ANALYZER</Text>
              <Text style={styles.panelTitle}>
                Paste ingredients to score 0–100 for {activePet.name}
              </Text>
              <TextInput
                value={productName}
                onChangeText={setProductName}
                placeholder="Product name (optional)"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
              />
              <TextInput
                value={ingredientsText}
                onChangeText={setIngredientsText}
                placeholder="Paste comma-separated ingredients (e.g., Deboned Chicken, Corn, Mixed Tocopherols...)"
                placeholderTextColor={COLORS.textMuted}
                style={styles.textArea}
                multiline
                textAlignVertical="top"
              />
              <Pressable
                onPress={() => handleAnalyzeLabel()}
                style={styles.submitBtn}
              >
                <Text style={styles.submitBtnText}>Analyze Label</Text>
              </Pressable>

              <Text style={[styles.panelLabel, { marginTop: 18 }]}>
                TRY A SAMPLE LABEL
              </Text>
              <View style={styles.sampleList}>
                {SAMPLE_PET_LABELS.map((sample) => (
                  <Pressable
                    key={sample.id}
                    onPress={() =>
                      handleAnalyzeLabel(sample.ingredients, sample.title)
                    }
                    style={styles.sampleCard}
                  >
                    <View style={styles.sampleBody}>
                      <Text style={styles.sampleTitle}>{sample.title}</Text>
                      <Text style={styles.sampleSub}>{sample.subtitle}</Text>
                    </View>
                    <Ionicons
                      name="arrow-forward-circle"
                      size={22}
                      color={COLORS.primary}
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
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
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  modeWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  modeBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.input,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  modeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modeTextActive: {
    color: COLORS.text,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 14,
  },
  cameraCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.hero,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  cameraView: {
    height: 210,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewfinderFrame: {
    width: '82%',
    height: '66%',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  frameHint: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    backgroundColor: 'rgba(15,23,42,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cameraPlaceholder: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
  },
  cameraIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    ...SHADOWS.soft,
  },
  camTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  camSub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  allowBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  allowBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
  camActions: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    backgroundColor: COLORS.white,
  },
  camActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.sm,
    paddingVertical: 11,
  },
  camActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  captureBtn: {
    backgroundColor: COLORS.primary,
  },
  captureBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  noteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryRing,
    borderRadius: RADII.input,
    padding: 12,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  panelCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.card,
    padding: 16,
    ...SHADOWS.soft,
  },
  panelLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 10,
  },
  textArea: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    height: 98,
    fontSize: 14.5,
    color: COLORS.text,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  popularWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularChip: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  popularText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  sampleList: {
    gap: 8,
  },
  sampleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.input,
    padding: 12,
    gap: 10,
  },
  sampleBody: {
    flex: 1,
  },
  sampleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  sampleSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
