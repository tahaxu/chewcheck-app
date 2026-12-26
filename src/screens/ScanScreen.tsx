import React, { useRef, useState } from 'react';
import {
  Alert,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { findHumanFoodByText, getHumanFoodById } from '../data/foods';
import { SAMPLE_PET_LABELS, analyzePetFoodLabel } from '../data/petIngredients';
import { COLORS, RADII } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Scan'>;

const HUMAN_QUICK_SAMPLES = [
  { id: 'avocado', emoji: '🥑', label: 'Fresh Avocado' },
  { id: 'chocolate', emoji: '🍫', label: 'Dark Chocolate Bar' },
  { id: 'grapes-raisins', emoji: '🍇', label: 'Grapes & Raisins' },
  { id: 'onion', emoji: '🧅', label: 'Onion' },
  { id: 'cheese', emoji: '🧀', label: 'Cheese' },
  { id: 'apple', emoji: '🍎', label: 'Apple Slices' },
] as const;

export const ScanScreen: React.FC<Props> = ({ navigation, route }) => {
  const { activePet, defaultScanMode, recordHumanFoodCheck, recordLabelCheck } =
    useApp();
  const [mode, setMode] = useState<'human' | 'label'>(
    route.params?.mode ?? defaultScanMode
  );
  const [flashOn, setFlashOn] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [productName, setProductName] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [photoFeedback, setPhotoFeedback] = useState<string | null>(null);

  const liveCameraActive = Platform.OS !== 'web' && Boolean(permission?.granted);

  const handleEnableCamera = async () => {
    if (Platform.OS === 'web') {
      setManualModalOpen(true);
      return;
    }
    try {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Camera Permission Needed',
          'Enable camera access in your device settings to scan live, or tap a Quick Test Sample / Type below.'
        );
      }
    } catch {
      Alert.alert(
        'Camera Unavailable',
        'Use Gallery or Quick Test Samples below.'
      );
    }
  };

  const handleQuickHumanSample = (foodId: string) => {
    const found = getHumanFoodById(foodId);
    if (!found) return;
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleQuickLabelSample = (
    ingredients: string,
    title: string
  ) => {
    const result = analyzePetFoodLabel(ingredients, activePet, title);
    recordLabelCheck(result);
    navigation.navigate('LabelResult', { result });
  };

  const handleAnalyzeManualFood = () => {
    const query = foodQuery.trim();
    if (!query) {
      Alert.alert('Enter a food name', 'Type a food such as avocado or grapes.');
      return;
    }
    const found = findHumanFoodByText(query);
    if (!found) {
      Alert.alert(
        'Not in offline library yet',
        `"${query}" wasn't matched. Try Search to browse all foods and ingredients.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Search',
            onPress: () => {
              setManualModalOpen(false);
              navigation.navigate('MainTabs', { screen: 'Search' });
            },
          },
        ]
      );
      return;
    }
    setManualModalOpen(false);
    setFoodQuery('');
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleAnalyzeManualLabel = () => {
    const text = ingredientsText.trim();
    if (text.length < 4) {
      Alert.alert(
        'Paste ingredients',
        'Enter comma-separated pet food ingredients (e.g., Deboned Salmon, Pumpkin, Taurine).'
      );
      return;
    }
    const result = analyzePetFoodLabel(text, activePet, productName);
    if (result.ingredients.length === 0) {
      Alert.alert(
        'No ingredients detected',
        'Separate each ingredient with commas.'
      );
      return;
    }
    setManualModalOpen(false);
    setIngredientsText('');
    setProductName('');
    recordLabelCheck(result);
    navigation.navigate('LabelResult', { result });
  };

  const handleShutterPress = async () => {
    if (!liveCameraActive) {
      setPhotoFeedback(
        mode === 'human'
          ? 'Camera not enabled — choose a sample below or type a food name.'
          : 'Camera not enabled — choose a sample label or paste ingredients.'
      );
      setManualModalOpen(true);
      return;
    }
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.65 });
      if (photo?.uri) {
        setPhotoFeedback(
          mode === 'human'
            ? 'Photo captured! Confirm the food name to run an instant offline safety check.'
            : 'Label captured! Paste or confirm the ingredient text to score it 0–100.'
        );
        setManualModalOpen(true);
      }
    } catch {
      Alert.alert(
        'Capture Failed',
        'Could not capture photo on this device. Try Gallery or Quick Test Samples.'
      );
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Photos Permission Needed',
          'Enable photo library access to pick a food or label image.'
        );
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!picked.canceled && picked.assets?.length > 0) {
        setPhotoFeedback(
          mode === 'human'
            ? 'Image selected! Enter the food name below to check offline safety rules.'
            : 'Label selected! Paste the ingredient list below to score and flag allergens.'
        );
        setManualModalOpen(true);
      }
    } catch {
      Alert.alert('Gallery Error', 'Could not open your photo library.');
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Live Camera Layer behind UI when granted */}
      {liveCameraActive && (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={flashOn}
        />
      )}

      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.iconPillBtn,
              pressed && { opacity: 0.75 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Close scanner"
          >
            <Ionicons name="close" size={20} color={COLORS.white} />
          </Pressable>

          <View style={styles.modePill}>
            <Pressable
              onPress={() => setMode('human')}
              style={[
                styles.modeSegment,
                mode === 'human' && styles.modeSegmentActive,
              ]}
            >
              <Text
                style={[
                  styles.modeSegmentText,
                  mode === 'human' && styles.modeSegmentTextActive,
                ]}
              >
                Human Food
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('label')}
              style={[
                styles.modeSegment,
                mode === 'label' && styles.modeSegmentActive,
              ]}
            >
              <Text
                style={[
                  styles.modeSegmentText,
                  mode === 'label' && styles.modeSegmentTextActive,
                ]}
              >
                Ingredient Label
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setFlashOn((prev) => !prev)}
            style={({ pressed }) => [
              styles.flashBtn,
              flashOn && styles.flashBtnOn,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Toggle flash ${flashOn ? 'off' : 'on'}`}
          >
            <Ionicons
              name={flashOn ? 'flash' : 'flash-outline'}
              size={14}
              color={flashOn ? '#0B1220' : '#FBBF24'}
            />
            <Text
              style={[
                styles.flashText,
                flashOn && { color: '#0B1220' },
              ]}
            >
              {flashOn ? 'On' : 'Off'}
            </Text>
          </Pressable>
        </View>

        {/* Center Dashed Viewfinder */}
        <View style={styles.centerArea}>
          <View style={styles.viewfinder}>
            {!liveCameraActive ? (
              <Pressable
                onPress={handleEnableCamera}
                style={({ pressed }) => [
                  styles.enableCamPill,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.enableCamText}>
                  {Platform.OS === 'web'
                    ? 'Enter Food Manually'
                    : 'Enable Live Camera'}
                </Text>
              </Pressable>
            ) : null}
            <Text style={styles.frameCaption}>
              {mode === 'human'
                ? 'Center the food item inside the frame'
                : 'Align the ingredient label inside the frame'}
            </Text>
          </View>
        </View>

        {/* Quick Test Samples */}
        <View style={styles.samplesArea}>
          <Text style={styles.samplesLabel}>QUICK TEST SAMPLES</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.samplesRow}
          >
            {mode === 'human'
              ? HUMAN_QUICK_SAMPLES.map((s) => (
                  <Pressable
                    key={s.id}
                    onPress={() => handleQuickHumanSample(s.id)}
                    style={({ pressed }) => [
                      styles.samplePill,
                      pressed && { backgroundColor: '#263449' },
                    ]}
                  >
                    <Text style={styles.sampleEmoji}>{s.emoji}</Text>
                    <Text style={styles.sampleText}>{s.label}</Text>
                  </Pressable>
                ))
              : SAMPLE_PET_LABELS.map((s, idx) => (
                  <Pressable
                    key={s.id}
                    onPress={() =>
                      handleQuickLabelSample(s.ingredients, s.title)
                    }
                    style={({ pressed }) => [
                      styles.samplePill,
                      pressed && { backgroundColor: '#263449' },
                    ]}
                  >
                    <Text style={styles.sampleEmoji}>
                      {idx === 0 ? '🐟' : idx === 1 ? '🍗' : '⚠️'}
                    </Text>
                    <Text style={styles.sampleText}>{s.title}</Text>
                  </Pressable>
                ))}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Bottom Shutter Bar */}
      <SafeAreaView edges={['bottom']} style={styles.shutterBarSafe}>
        <View style={styles.shutterBar}>
          <Pressable
            onPress={handlePickGallery}
            style={({ pressed }) => [
              styles.bottomSidePill,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.bottomSideText}>Gallery</Text>
          </Pressable>

          <Pressable
            onPress={handleShutterPress}
            style={({ pressed }) => [
              styles.shutterOuter,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Capture photo"
          >
            <View style={styles.shutterInner} />
          </Pressable>

          <Pressable
            onPress={() => {
              setPhotoFeedback(null);
              setManualModalOpen(true);
            }}
            style={({ pressed }) => [
              styles.bottomSidePill,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.bottomSideText}>
              {mode === 'human' ? 'Type' : 'Paste'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* Dark Manual Input Modal */}
      <Modal
        visible={manualModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setManualModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalBackdropTap}
            onPress={() => setManualModalOpen(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {mode === 'human'
                  ? `Check food for ${activePet.name}`
                  : `Paste label for ${activePet.name}`}
              </Text>
              <Pressable
                onPress={() => setManualModalOpen(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={18} color="#CBD5E1" />
              </Pressable>
            </View>

            {photoFeedback && (
              <Text style={styles.modalFeedback}>{photoFeedback}</Text>
            )}

            {mode === 'human' ? (
              <>
                <TextInput
                  value={foodQuery}
                  onChangeText={setFoodQuery}
                  placeholder="e.g., chocolate, grapes, avocado, cheese..."
                  placeholderTextColor="#64748B"
                  style={styles.darkInput}
                  autoFocus
                  returnKeyType="search"
                  onSubmitEditing={handleAnalyzeManualFood}
                />
                <Pressable
                  onPress={handleAnalyzeManualFood}
                  style={styles.modalSubmitBtn}
                >
                  <Text style={styles.modalSubmitText}>Check Safety</Text>
                </Pressable>
              </>
            ) : (
              <>
                <TextInput
                  value={productName}
                  onChangeText={setProductName}
                  placeholder="Product name (optional)"
                  placeholderTextColor="#64748B"
                  style={styles.darkInput}
                />
                <TextInput
                  value={ingredientsText}
                  onChangeText={setIngredientsText}
                  placeholder="Paste comma-separated ingredients..."
                  placeholderTextColor="#64748B"
                  style={styles.darkTextArea}
                  multiline
                  textAlignVertical="top"
                />
                <Pressable
                  onPress={handleAnalyzeManualLabel}
                  style={styles.modalSubmitBtn}
                >
                  <Text style={styles.modalSubmitText}>Analyze Label</Text>
                </Pressable>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
  },
  iconPillBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modePill: {
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderRadius: RADII.pill,
    padding: 3,
    gap: 2,
  },
  modeSegment: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  modeSegmentActive: {
    backgroundColor: COLORS.primary,
  },
  modeSegmentText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  modeSegmentTextActive: {
    color: COLORS.white,
  },
  flashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(30, 41, 59, 0.85)',
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  flashBtnOn: {
    backgroundColor: '#FBBF24',
  },
  flashText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  centerArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  viewfinder: {
    width: '100%',
    aspectRatio: 1.08,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#14B8A6',
    backgroundColor: 'rgba(11, 18, 32, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  enableCamPill: {
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderRadius: RADII.pill,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.22)',
  },
  enableCamText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  frameCaption: {
    fontSize: 13.5,
    color: '#CBD5E1',
    textAlign: 'center',
    fontWeight: '500',
  },
  samplesArea: {
    paddingBottom: 18,
  },
  samplesLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  samplesRow: {
    paddingHorizontal: 18,
    gap: 10,
  },
  samplePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sampleEmoji: {
    fontSize: 16,
  },
  sampleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  shutterBarSafe: {
    backgroundColor: '#05080F',
  },
  shutterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 12,
  },
  bottomSidePill: {
    minWidth: 78,
    backgroundColor: '#1E293B',
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignItems: 'center',
  },
  bottomSideText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  shutterOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    justifyContent: 'flex-end',
  },
  modalBackdropTap: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: '#111827',
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderColor: '#1E293B',
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: '#334155',
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFeedback: {
    fontSize: 13,
    lineHeight: 18,
    color: '#5EEAD4',
    marginBottom: 12,
  },
  darkInput: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 15,
    color: COLORS.white,
    marginBottom: 12,
  },
  darkTextArea: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: RADII.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    height: 104,
    fontSize: 14.5,
    color: COLORS.white,
    marginBottom: 12,
  },
  modalSubmitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 15,
    alignItems: 'center',
  },
  modalSubmitText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.white,
  },
});
