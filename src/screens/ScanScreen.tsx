import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Linking,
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
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../navigation/types';
import { useApp, useI18n } from '../context/AppContext';
import { useAppAlert, AppAlertOptions } from '../context/AlertContext';
import { findHumanFoodByText, getHumanFoodById } from '../data/foods';
import { analyzePetFoodLabel } from '../data/petIngredients';
import {
  getLocalizedHumanQuickSamples,
  getLocalizedSamplePetLabels,
} from '../data/localizedData';
import {
  analyzeFoodImageWithAI,
  analyzeFoodTextWithAI,
  analyzeLabelImageWithAI,
  getGeminiErrorMessage,
} from '../services/geminiService';
import { compressImageForProxy } from '../utils/imageCompression';
import { FREE_FOOD_CHECK_LIMIT } from '../types/chewcheck';
import { COLORS, RADII } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Scan'>;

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
  const { showAlert } = useAppAlert();

  const [mode, setMode] = useState<'human' | 'label'>(
    route.params?.mode ?? defaultScanMode
  );
  const [flashOn, setFlashOn] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const [busy, setBusy] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingUri, setAnalyzingUri] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [productName, setProductName] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);

  const routeMode = route.params?.mode;
  const [prevRouteMode, setPrevRouteMode] = useState(routeMode);
  if (routeMode && routeMode !== prevRouteMode) {
    setPrevRouteMode(routeMode);
    setMode(routeMode);
  }

  const resetTransientState = useCallback(() => {
    requestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    inFlightRef.current = false;
    setBusy(false);
    setAnalyzing(false);
    setAnalyzingUri(null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Clear any leftover analyzing overlay whenever this screen becomes active.
      inFlightRef.current = false;
      setBusy(false);
      setAnalyzing(false);
      setAnalyzingUri(null);
      return () => {
        // Leaving ScanScreen aborts & invalidates any in-flight AI request so it cannot consume quota or navigate later.
        resetTransientState();
      };
    }, [resetTransientState])
  );

  const humanQuickSamples = getLocalizedHumanQuickSamples(t);
  const samplePetLabels = getLocalizedSamplePetLabels(t);

  const liveCameraActive = Platform.OS !== 'web' && Boolean(permission?.granted);

  const closeManualModal = () => {
    setManualModalOpen(false);
    setInlineError(null);
  };

  const closeManualAndAlert = (options: AppAlertOptions) => {
    setManualModalOpen(false);
    setInlineError(null);
    setTimeout(() => showAlert(options), Platform.OS === 'ios' ? 180 : 0);
  };

  const openPermissionAlert = (title: string, message: string) => {
    showAlert({
      title,
      message,
      tone: 'warning',
      buttons: [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('openSettings'),
          onPress: () => {
            Linking.openSettings().catch(() => undefined);
          },
        },
      ],
    });
  };

  const ensureCheckQuota = (fromManualModal = false): boolean => {
    if (isPro || canPerformFoodCheck) return true;
    const alertOpts: AppAlertOptions = {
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
    };
    if (fromManualModal) {
      closeManualAndAlert(alertOpts);
    } else {
      showAlert(alertOpts);
    }
    return false;
  };

  const runAiImageAnalysis = async (params: {
    uri?: string;
    fallbackBase64?: string;
    mimeType?: string;
    reqId: number;
  }) => {
    if (params.reqId !== requestIdRef.current) return;
    setAnalyzingUri(params.uri ?? null);
    setAnalyzing(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const compressed = await compressImageForProxy(params.uri, {
        maxDimension: mode === 'label' ? 1280 : 1024,
        quality: mode === 'label' ? 0.72 : 0.6,
        fallbackBase64: params.fallbackBase64,
        fallbackMimeType: params.mimeType,
      });
      if (params.reqId !== requestIdRef.current) return;
      if (!compressed.ok) {
        showAlert({
          title: t('errorTitle'),
          message:
            compressed.error === 'too_large'
              ? t('aiPayloadTooLargeError')
              : t('galleryReadError'),
          tone: 'warning',
        });
        return;
      }

      if (mode === 'human') {
        const res = await analyzeFoodImageWithAI({
          base64: compressed.image.base64,
          mimeType: compressed.image.mimeType,
          pet: activePet,
          language,
          t,
          signal: controller.signal,
        });
        if (params.reqId !== requestIdRef.current) return;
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
            title: t('invalidPhotoTitle'),
            message: res.reason,
            tone: 'warning',
          });
          return;
        }
        consumeFoodCheck();
        saveAiFood(res.food);
        recordHumanFoodCheck(res.food, activePet, 'AI ANALYSIS', params.uri);
        requestIdRef.current += 1;
        abortControllerRef.current = null;
        setAnalyzing(false);
        setAnalyzingUri(null);
        setBusy(false);
        navigation.replace('HumanFoodResult', {
          itemType: 'human_food',
          itemId: res.food.id,
          source: 'AI ANALYSIS',
          photoUri: params.uri,
          aiFood: res.food,
        });
      } else {
        const res = await analyzeLabelImageWithAI({
          base64: compressed.image.base64,
          mimeType: compressed.image.mimeType,
          pet: activePet,
          language,
          t,
          signal: controller.signal,
        });
        if (params.reqId !== requestIdRef.current) return;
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
            title: t('invalidPhotoTitle'),
            message: res.reason,
            tone: 'warning',
          });
          return;
        }
        const analyzed = analyzePetFoodLabel(
          res.ingredientsText,
          activePet,
          res.productName,
          { t, language }
        );
        if (analyzed.ingredients.length === 0) {
          showAlert({
            title: t('invalidPhotoTitle'),
            message: t('invalidLabelGeneric'),
            tone: 'warning',
          });
          return;
        }
        consumeFoodCheck();
        recordLabelCheck(analyzed);
        requestIdRef.current += 1;
        abortControllerRef.current = null;
        setAnalyzing(false);
        setAnalyzingUri(null);
        setBusy(false);
        navigation.replace('LabelResult', { result: analyzed });
      }
    } finally {
      if (params.reqId === requestIdRef.current) {
        abortControllerRef.current = null;
        inFlightRef.current = false;
        setBusy(false);
        setAnalyzing(false);
        setAnalyzingUri(null);
      }
    }
  };

  const handleEnableCamera = async () => {
    if (Platform.OS === 'web') {
      setInlineError(null);
      setManualModalOpen(true);
      return;
    }
    try {
      const res = await requestPermission();
      if (!res.granted) {
        openPermissionAlert(t('cameraPermTitle'), t('cameraPermBody'));
      }
    } catch {
      openPermissionAlert(t('cameraPermTitle'), t('cameraPermBody'));
    }
  };

  const handleShutterPress = async () => {
    if (inFlightRef.current) return;
    if (!ensureCheckQuota()) return;
    if (!liveCameraActive) {
      await handleEnableCamera();
      return;
    }
    inFlightRef.current = true;
    setBusy(true);
    const reqId = ++requestIdRef.current;
    try {
      const photo = await cameraRef.current?.takePictureAsync({
        base64: Platform.OS === 'web',
        quality: 0.72,
      });
      if (reqId !== requestIdRef.current) return;
      if (!photo?.uri && !photo?.base64) {
        inFlightRef.current = false;
        setBusy(false);
        showAlert({
          title: t('errorTitle'),
          message: t('captureFailedError'),
          tone: 'danger',
        });
        return;
      }
      await runAiImageAnalysis({
        uri: photo.uri,
        fallbackBase64: photo.base64,
        mimeType: 'image/jpeg',
        reqId,
      });
    } catch {
      if (reqId === requestIdRef.current) {
        inFlightRef.current = false;
        setBusy(false);
        showAlert({
          title: t('errorTitle'),
          message: t('cameraCaptureError'),
          tone: 'danger',
        });
      }
    }
  };

  const handlePickGallery = async () => {
    if (inFlightRef.current) return;
    if (!ensureCheckQuota()) return;
    inFlightRef.current = true;
    setBusy(true);
    const reqId = ++requestIdRef.current;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (reqId !== requestIdRef.current) return;
      if (!perm.granted) {
        inFlightRef.current = false;
        setBusy(false);
        openPermissionAlert(t('photosPermTitle'), t('photosPermBody'));
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        base64: Platform.OS === 'web',
        quality: 0.75,
      });
      if (reqId !== requestIdRef.current) return;
      if (!picked.canceled && picked.assets?.length > 0) {
        const asset = picked.assets[0];
        if (!asset.uri && !asset.base64) {
          inFlightRef.current = false;
          setBusy(false);
          showAlert({
            title: t('errorTitle'),
            message: t('galleryReadError'),
            tone: 'danger',
          });
          return;
        }
        await runAiImageAnalysis({
          uri: asset.uri,
          fallbackBase64: asset.base64 ?? undefined,
          mimeType: asset.mimeType || 'image/jpeg',
          reqId,
        });
      } else {
        inFlightRef.current = false;
        setBusy(false);
      }
    } catch {
      if (reqId === requestIdRef.current) {
        inFlightRef.current = false;
        setBusy(false);
        showAlert({
          title: t('errorTitle'),
          message: t('galleryOpenError'),
          tone: 'danger',
        });
      }
    }
  };

  const handleQuickHumanSample = (foodId: string) => {
    if (inFlightRef.current) return;
    if (!ensureCheckQuota()) return;
    const found = getHumanFoodById(foodId);
    if (!found) return;
    inFlightRef.current = true;
    setBusy(true);
    consumeFoodCheck();
    recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
    navigation.replace('HumanFoodResult', {
      itemType: 'human_food',
      itemId: found.id,
      source: 'QUICK CHECK',
    });
  };

  const handleQuickLabelSample = (ingredients: string, title: string) => {
    if (inFlightRef.current) return;
    if (!ensureCheckQuota()) return;
    inFlightRef.current = true;
    setBusy(true);
    const result = analyzePetFoodLabel(ingredients, activePet, title, {
      t,
      language,
    });
    consumeFoodCheck();
    recordLabelCheck(result);
    navigation.replace('LabelResult', { result });
  };

  const handleAnalyzeManualFood = async () => {
    if (inFlightRef.current) return;
    const query = foodQuery.trim();
    if (!query) {
      setInlineError(t('manualFoodEmptyError'));
      return;
    }
    if (!ensureCheckQuota(true)) return;

    inFlightRef.current = true;
    setBusy(true);
    const reqId = ++requestIdRef.current;

    const found = findHumanFoodByText(query);
    if (found) {
      closeManualModal();
      setFoodQuery('');
      consumeFoodCheck();
      recordHumanFoodCheck(found, activePet, 'QUICK CHECK');
      navigation.replace('HumanFoodResult', {
        itemType: 'human_food',
        itemId: found.id,
        source: 'QUICK CHECK',
      });
      return;
    }

    // Fallback to AI text analysis via proxy for foods not in the offline database.
    closeManualModal();
    setAnalyzing(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      const res = await analyzeFoodTextWithAI({
        query,
        pet: activePet,
        language,
        t,
        signal: controller.signal,
      });
      if (reqId !== requestIdRef.current) return;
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
      setFoodQuery('');
      consumeFoodCheck();
      saveAiFood(res.food);
      recordHumanFoodCheck(res.food, activePet, 'AI ANALYSIS');
      requestIdRef.current += 1;
      abortControllerRef.current = null;
      setAnalyzing(false);
      setAnalyzingUri(null);
      setBusy(false);
      navigation.replace('HumanFoodResult', {
        itemType: 'human_food',
        itemId: res.food.id,
        source: 'AI ANALYSIS',
        aiFood: res.food,
      });
    } finally {
      if (reqId === requestIdRef.current) {
        abortControllerRef.current = null;
        inFlightRef.current = false;
        setBusy(false);
        setAnalyzing(false);
        setAnalyzingUri(null);
      }
    }
  };

  const handleAnalyzeManualLabel = () => {
    if (inFlightRef.current) return;
    const text = ingredientsText.trim();
    if (text.length < 4) {
      setInlineError(t('manualLabelTooShortError'));
      return;
    }
    if (!ensureCheckQuota(true)) return;
    const result = analyzePetFoodLabel(text, activePet, productName, {
      t,
      language,
    });
    if (result.ingredients.length === 0) {
      setInlineError(t('manualLabelEmptyError'));
      return;
    }
    inFlightRef.current = true;
    setBusy(true);
    closeManualModal();
    setIngredientsText('');
    setProductName('');
    consumeFoodCheck();
    recordLabelCheck(result);
    navigation.replace('LabelResult', { result });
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
              disabled={busy || analyzing}
              onPress={() => {
                setMode('human');
                setInlineError(null);
              }}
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
              disabled={busy || analyzing}
              onPress={() => {
                setMode('label');
                setInlineError(null);
              }}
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
                disabled={busy || analyzing}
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
              ? humanQuickSamples.map((s) => (
                  <Pressable
                    key={s.id}
                    disabled={busy || analyzing}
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
              : samplePetLabels.map((s) => (
                  <Pressable
                    key={s.id}
                    disabled={busy || analyzing}
                    onPress={() =>
                      handleQuickLabelSample(s.ingredients, s.title)
                    }
                    style={({ pressed }) => [
                      styles.samplePill,
                      pressed && { backgroundColor: '#263449' },
                    ]}
                  >
                    <Text style={styles.sampleEmoji}>{s.emoji}</Text>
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
            disabled={busy || analyzing}
            style={({ pressed }) => [
              styles.bottomSidePill,
              (busy || analyzing) && { opacity: 0.5 },
              pressed && !busy && !analyzing && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.bottomSideText}>{t('gallery')}</Text>
          </Pressable>

          <Pressable
            onPress={handleShutterPress}
            disabled={busy || analyzing}
            style={({ pressed }) => [
              styles.shutterOuter,
              (busy || analyzing) && { opacity: 0.55 },
              pressed && !busy && !analyzing && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('capturePhotoA11y')}
          >
            <View style={styles.shutterInner} />
          </Pressable>

          <Pressable
            disabled={busy || analyzing}
            onPress={() => {
              setInlineError(null);
              setManualModalOpen(true);
            }}
            style={({ pressed }) => [
              styles.bottomSidePill,
              (busy || analyzing) && { opacity: 0.5 },
              pressed && !busy && !analyzing && { opacity: 0.8 },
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
            <Pressable
              onPress={resetTransientState}
              style={({ pressed }) => [
                styles.analyzingCancelBtn,
                pressed && { opacity: 0.78 },
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.analyzingCancelText}>{t('cancel')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Explicit Manual Input Modal (ONLY opened when user taps Type / Paste) */}
      <Modal
        visible={manualModalOpen}
        transparent
        animationType="slide"
        onRequestClose={closeManualModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalBackdropTap}
            onPress={closeManualModal}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={2}>
                {mode === 'human'
                  ? t('checkFoodFor', { name: activePet.name })
                  : t('pasteLabelFor', { name: activePet.name })}
              </Text>
              <Pressable
                onPress={closeManualModal}
                style={styles.modalClose}
                accessibilityRole="button"
                accessibilityLabel={t('close')}
              >
                <Ionicons name="close" size={18} color="#CBD5E1" />
              </Pressable>
            </View>

            {mode === 'human' ? (
              <>
                <TextInput
                  value={foodQuery}
                  onChangeText={(txt) => {
                    setFoodQuery(txt);
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder={t('typeFoodPlaceholder')}
                  placeholderTextColor="#64748B"
                  style={styles.darkInput}
                  autoFocus
                  returnKeyType="search"
                  onSubmitEditing={() => {
                    handleAnalyzeManualFood().catch(() => undefined);
                  }}
                />
                {inlineError ? (
                  <View style={styles.inlineErrorBanner}>
                    <Ionicons name="alert-circle" size={16} color="#FCA5A5" />
                    <Text style={styles.inlineErrorText}>{inlineError}</Text>
                  </View>
                ) : null}
                <Pressable
                  onPress={() => {
                    handleAnalyzeManualFood().catch(() => undefined);
                  }}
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
                  onChangeText={(txt) => {
                    setIngredientsText(txt);
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder={t('pasteIngredientsPlaceholder')}
                  placeholderTextColor="#64748B"
                  style={styles.darkTextArea}
                  multiline
                  textAlignVertical="top"
                />
                {inlineError ? (
                  <View style={styles.inlineErrorBanner}>
                    <Ionicons name="alert-circle" size={16} color="#FCA5A5" />
                    <Text style={styles.inlineErrorText}>{inlineError}</Text>
                  </View>
                ) : null}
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
  analyzingCancelBtn: {
    marginTop: 6,
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
  },
  analyzingCancelText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#E2E8F0',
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
    flex: 1,
    marginRight: 10,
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
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(127, 29, 29, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.5)',
    borderRadius: RADII.input,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#FECACA',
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
