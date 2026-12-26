import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { useApp, useI18n } from '../context/AppContext';
import { findHumanFoodByText, getHumanFoodById } from '../data/foods';
import { SAMPLE_PET_LABELS, analyzePetFoodLabel } from '../data/petIngredients';
import {
  analyzeFoodImageWithAI,
  analyzeLabelImageWithAI,
} from '../services/geminiService';
import { FREE_FOOD_CHECK_LIMIT } from '../types/chewcheck';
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
  const {
    activePet,
    defaultScanMode,
    isPro,
    remainingFoodChecks,
    canPerformFoodCheck,
    consumeFoodCheck,
    saveAiFood,
    recordHumanFoodCheck,
    recordLabelCheck,
  } = useApp();
  const { language, t } = useI18n();

  const [mode, setMode] = useState<'human' | 'label'>(
    route.params?.mode ?? defaultScanMode
  );
  const [flashOn, setFlashOn] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingUri, setAnalyzingUri] = useState<string | null>(null);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [productName, setProductName] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');

  const liveCameraActive = Platform.OS !== 'web' && Boolean(permission?.granted);

  const ensureCheckQuota = (): boolean => {
    if (isPro || canPerformFoodCheck) return true;
    Alert.alert(
      t('limitFoodReachedTitle'),
      t('limitFoodReachedBody'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('upgradeToPro'),
          onPress: () => navigation.navigate('Paywall'),
        },
      ]
    );
    return false;
  };

  const runAiImageAnalysis = async (params: {
    base64: string;
    mimeType: string;
    uri?: string;
  }) => {
    if (!ensureCheckQuota()) return;
    setAnalyzingUri(params.uri ?? null);
    setAnalyzing(true);
    try {
      if (mode === 'human') {
        const res = await analyzeFoodImageWithAI({
          base64: params.base64,
          mimeType: params.mimeType,
          pet: activePet,
          language,
        });
        if (!res.ok) {
          Alert.alert(t('errorTitle'), res.error.message);
          return;
        }
        if (!res.valid) {
          Alert.alert(t('invalidPhotoTitle'), res.reason);
          return;
        }
        consumeFoodCheck();
        saveAiFood(res.food);
        recordHumanFoodCheck(res.food, activePet, 'AI ANALYSIS', params.uri);
        navigation.navigate('HumanFoodResult', {
          itemType: 'human_food',
          itemId: res.food.id,
          source: 'AI ANALYSIS',
          photoUri: params.uri,
          aiFood: res.food,
        });
      } else {
        const res = await analyzeLabelImageWithAI({
          base64: params.base64,
          mimeType: params.mimeType,
          pet: activePet,
          language,
        });
        if (!res.ok) {
          Alert.alert(t('errorTitle'), res.error.message);
          return;
        }
        if (!res.valid) {
          Alert.alert(t('invalidPhotoTitle'), res.reason);
          return;
        }
        const analyzed = analyzePetFoodLabel(
          res.ingredientsText,
          activePet,
          res.productName
        );
        if (analyzed.ingredients.length === 0) {
          Alert.alert(
            t('invalidPhotoTitle'),
            'Could not extract ingredients from this label. Try taking a clearer photo.'
          );
          return;
        }
        consumeFoodCheck();
        recordLabelCheck(analyzed);
        navigation.navigate('LabelResult', { result: analyzed });
      }
    } finally {
      setAnalyzing(false);
      setAnalyzingUri(null);
    }
  };

  const handleEnableCamera = async () => {
    if (Platform.OS === 'web') {
      setManualModalOpen(true);
      return;
    }
    try {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(t('cameraPermTitle'), t('cameraPermBody'));
      }
    } catch {
      Alert.alert(t('cameraPermTitle'), t('cameraPermBody'));
    }
  };

  const handleShutterPress = async () => {
    if (analyzing) return;
    if (!ensureCheckQuota()) return;
    if (!liveCameraActive) {
      await handleEnableCamera();
      return;
    }
    try {
      const photo = await cameraRef.current?.takePictureAsync({
        base64: true,
        quality: 0.55,
      });
      if (!photo?.base64) {
        Alert.alert(t('errorTitle'), 'Could not capture image data. Please try again.');
        return;
      }
      await runAiImageAnalysis({
        base64: photo.base64,
        mimeType: 'image/jpeg',
        uri: photo.uri,
      });
    } catch {
      Alert.alert(t('errorTitle'), 'Camera capture failed. Try Gallery or Quick Test Samples.');
    }
  };

  const handlePickGallery = async () => {
    if (analyzing) return;
    if (!ensureCheckQuota()) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t('photosPermTitle'), t('photosPermBody'));
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        base64: true,
        quality: 0.55,
      });
      if (!picked.canceled && picked.assets?.length > 0) {
        const asset = picked.assets[0];
        if (!asset.base64) {
          Alert.alert(t('errorTitle'), 'Could not read image data from gallery.');
          return;
        }
        await runAiImageAnalysis({
          base64: asset.base64,
          mimeType: asset.mimeType || 'image/jpeg',
          uri: asset.uri,
        });
      }
    } catch {
      Alert.alert(t('errorTitle'), 'Could not open your photo library.');
    }
  };

  const handleQuickHumanSample = (foodId: string) => {
    if (!ensureCheckQuota()) return;
    const found = getHumanFoodById(foodId);
    if (!found) return;
    consumeFoodCheck();
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleQuickLabelSample = (ingredients: string, title: string) => {
    if (!ensureCheckQuota()) return;
    const result = analyzePetFoodLabel(ingredients, activePet, title);
    consumeFoodCheck();
    recordLabelCheck(result);
    navigation.navigate('LabelResult', { result });
  };

  const handleAnalyzeManualFood = () => {
    const query = foodQuery.trim();
    if (!query) return;
    if (!ensureCheckQuota()) return;
    const found = findHumanFoodByText(query);
    if (!found) {
      Alert.alert(
        t('noMatchesTitle'),
        t('noMatchesSub'),
        [
          { text: t('cancel'), style: 'cancel' },
          {
            text: t('tabSearch'),
            onPress: () => {
              setManualModalOpen(false);
              navigation.navigate('MainTabs', {
                screen: 'Search',
                params: { initialQuery: query },
              } as never);
            },
          },
        ]
      );
      return;
    }
    setManualModalOpen(false);
    setFoodQuery('');
    consumeFoodCheck();
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.navigate('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleAnalyzeManualLabel = () => {
    const text = ingredientsText.trim();
    if (text.length < 4) return;
    if (!ensureCheckQuota()) return;
    const result = analyzePetFoodLabel(text, activePet, productName);
    if (result.ingredients.length === 0) return;
    setManualModalOpen(false);
    setIngredientsText('');
    setProductName('');
    consumeFoodCheck();
    recordLabelCheck(result);
    navigation.navigate('LabelResult', { result });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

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
            accessibilityLabel={t('close')}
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
                {t('scanHumanFood')}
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
                {t('scanIngredientLabel')}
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
          >
            <Ionicons
              name={flashOn ? 'flash' : 'flash-outline'}
              size={14}
              color={flashOn ? '#0B1220' : '#FBBF24'}
            />
            <Text style={[styles.flashText, flashOn && { color: '#0B1220' }]}>
              {flashOn ? t('flashOn') : t('flashOff')}
            </Text>
          </Pressable>
        </View>

        {!isPro && (
          <View style={styles.quotaWrap}>
            <Pressable
              onPress={() => navigation.navigate('Paywall')}
              style={styles.quotaPill}
            >
              <Ionicons name="sparkles" size={12} color="#5EEAD4" />
              <Text style={styles.quotaText}>
                {t('freeChecksLeft', {
                  left: remainingFoodChecks,
                  total: FREE_FOOD_CHECK_LIMIT,
                })}
              </Text>
            </Pressable>
          </View>
        )}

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
                    ? t('enterFoodManually')
                    : t('enableLiveCamera')}
                </Text>
              </Pressable>
            ) : null}
            <Text style={styles.frameCaption}>
              {mode === 'human' ? t('centerFoodFrame') : t('alignLabelFrame')}
            </Text>
          </View>
        </View>

        {/* Quick Test Samples */}
        <View style={styles.samplesArea}>
          <Text style={styles.samplesLabel}>{t('quickTestSamples')}</Text>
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
            <Text style={styles.bottomSideText}>{t('gallery')}</Text>
          </Pressable>

          <Pressable
            onPress={handleShutterPress}
            disabled={analyzing}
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
            onPress={() => setManualModalOpen(true)}
            style={({ pressed }) => [
              styles.bottomSidePill,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.bottomSideText}>
              {mode === 'human' ? t('typeBtn') : t('pasteBtn')}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* Fullscreen AI Analyzing Overlay (NO manual product-name prompt after capture!) */}
      {analyzing && (
        <View style={styles.analyzingOverlay}>
          {analyzingUri ? (
            <Image
              source={{ uri: analyzingUri }}
              style={styles.analyzingBgImage}
              blurRadius={12}
            />
          ) : null}
          <View style={styles.analyzingCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.analyzingTitle}>
              {t('analyzingImage', { name: activePet.name })}
            </Text>
            <Text style={styles.analyzingSub}>{t('analyzingSub')}</Text>
          </View>
        </View>
      )}

      {/* Explicit Manual Input Modal (ONLY opened when user taps Type / Paste) */}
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
                  ? t('checkFoodFor', { name: activePet.name })
                  : t('pasteLabelFor', { name: activePet.name })}
              </Text>
              <Pressable
                onPress={() => setManualModalOpen(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={18} color="#CBD5E1" />
              </Pressable>
            </View>

            {mode === 'human' ? (
              <>
                <TextInput
                  value={foodQuery}
                  onChangeText={setFoodQuery}
                  placeholder={t('typeFoodPlaceholder')}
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
                  <Text style={styles.modalSubmitText}>{t('checkSafety')}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <TextInput
                  value={productName}
                  onChangeText={setProductName}
                  placeholder={t('productNameOptional')}
                  placeholderTextColor="#64748B"
                  style={styles.darkInput}
                />
                <TextInput
                  value={ingredientsText}
                  onChangeText={setIngredientsText}
                  placeholder={t('pasteIngredientsPlaceholder')}
                  placeholderTextColor="#64748B"
                  style={styles.darkTextArea}
                  multiline
                  textAlignVertical="top"
                />
                <Pressable
                  onPress={handleAnalyzeManualLabel}
                  style={styles.modalSubmitBtn}
                >
                  <Text style={styles.modalSubmitText}>{t('analyzeLabel')}</Text>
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
    fontSize: 12,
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
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  quotaWrap: {
    alignItems: 'center',
    marginTop: 10,
  },
  quotaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(13, 148, 136, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.45)',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  quotaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#CCFBF1',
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
    backgroundColor: 'rgba(11, 18, 32, 0.22)',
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
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 18, 32, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  analyzingBgImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.35,
  },
  analyzingCard: {
    backgroundColor: 'rgba(17, 24, 39, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(94, 234, 212, 0.3)',
    borderRadius: RADII.hero,
    paddingVertical: 28,
    paddingHorizontal: 28,
    alignItems: 'center',
    gap: 12,
  },
  analyzingTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
  },
  analyzingSub: {
    fontSize: 13.5,
    color: '#CBD5E1',
    textAlign: 'center',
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
