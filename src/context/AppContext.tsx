import React, { useCallback, useMemo, useRef } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CheckHistoryItem,
  FREE_FOOD_CHECK_LIMIT,
  FREE_SEARCH_LIMIT,
  HumanFoodItem,
  LabelAnalysisResult,
  PetIngredientItem,
  PetProfile,
  ProPlan,
  WeightUnit,
} from '../types/chewcheck';
import { buildPersonalizedFoodRule } from '../data/foods';
import {
  LanguageCode,
  detectDeviceLanguage,
  getLanguageMeta,
  isSupportedLanguage,
} from '../i18n/languages';
import {
  Translations,
  formatRelativeTimeLocalized,
  formatTemplate,
  getTranslations,
} from '../i18n/translations';
import {
  ensureRevenueCatConfigured,
  getCustomerInfoSafe,
  hasActiveProEntitlement,
  inferPlanFromCustomerInfo,
  isLiveRevenueCatAvailable,
  restorePurchasesSafe,
  shouldCancelTrialReminder,
  subscribeToCustomerInfoUpdates,
} from '../services/purchasesService';
import { cancelTrialReminderNotifications } from '../services/trialNotifications';

const STORAGE_KEY = '@chewcheck/state_v1';
const QUOTA_STORAGE_KEY = '@chewcheck/quotas_v1';

interface PersistedQuotas {
  foodChecksUsed: number;
  searchQueriesUsed: number;
}

export const DEFAULT_FALLBACK_PET: PetProfile = {
  id: 'pet_default',
  name: 'Max',
  species: 'dog',
  ageStage: 'adult',
  weight: 25,
  weightUnit: 'lbs',
  breed: 'Corgi',
  allergies: ['None / Not Sure'],
  tags: [],
  createdAt: Date.now(),
};

interface PersistedState {
  hasCompletedOnboarding: boolean;
  pets: PetProfile[];
  activePetId: string | null;
  history: CheckHistoryItem[];
  aiFoods: HumanFoodItem[];
  favorites: string[]; // `${kind}:${itemId}`
  isPro: boolean;
  proPlan: ProPlan | null;
  isSimulatedPro: boolean;
  defaultWeightUnit: WeightUnit;
  defaultScanMode: 'human' | 'label';
  language: LanguageCode;
  foodChecksUsed: number;
  searchQueriesUsed: number;
}

const INITIAL_PERSISTED: PersistedState = {
  hasCompletedOnboarding: false,
  pets: [],
  activePetId: null,
  history: [],
  aiFoods: [],
  favorites: [],
  isPro: false,
  proPlan: null,
  isSimulatedPro: false,
  defaultWeightUnit: 'lbs',
  defaultScanMode: 'human',
  language: detectDeviceLanguage(),
  foodChecksUsed: 0,
  searchQueriesUsed: 0,
};

function makeFavoriteKey(
  kind: 'human_food' | 'pet_ingredient' | 'pet_label',
  itemId: string
): string {
  return `${kind}:${itemId}`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

function normalizeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

async function readQuotasSafe(): Promise<PersistedQuotas | null> {
  try {
    const raw = await AsyncStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedQuotas>;
    return {
      foodChecksUsed: normalizeCount(parsed.foodChecksUsed),
      searchQueriesUsed: normalizeCount(parsed.searchQueriesUsed),
    };
  } catch {
    return null;
  }
}

async function writeQuotasSafe(quotas: PersistedQuotas): Promise<void> {
  try {
    await AsyncStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(quotas));
  } catch {
    // Ignore storage write failures.
  }
}

export type RestoreStatus =
  | 'restored'
  | 'not_found'
  | 'error'
  | 'dev_already_active'
  | 'dev_not_found';

export interface RestoreProOutcome {
  restored: boolean;
  simulated: boolean;
  status: RestoreStatus;
  errorDetail?: string;
}

export type NewPetInput = Omit<PetProfile, 'id' | 'createdAt'>;

interface AppContextValue {
  hydrated: boolean;
  hasCompletedOnboarding: boolean;
  pets: PetProfile[];
  activePet: PetProfile;
  history: CheckHistoryItem[];
  aiFoods: HumanFoodItem[];
  favorites: string[];
  isPro: boolean;
  proPlan: ProPlan | null;
  isSimulatedPro: boolean;
  defaultWeightUnit: WeightUnit;
  defaultScanMode: 'human' | 'label';
  language: LanguageCode;

  // Quotas
  foodChecksUsed: number;
  searchQueriesUsed: number;
  remainingFoodChecks: number;
  remainingSearches: number;
  canPerformFoodCheck: boolean;
  canPerformSearch: boolean;
  consumeFoodCheck: () => void;
  consumeSearchQuery: () => void;

  completeOnboarding: (petInput: NewPetInput) => PetProfile;
  resetOnboarding: () => Promise<void>;

  addPet: (petInput: NewPetInput, makeActive?: boolean) => PetProfile;
  updatePet: (id: string, patch: Partial<NewPetInput>) => void;
  deletePet: (id: string) => boolean;
  setActivePet: (id: string) => void;

  saveAiFood: (food: HumanFoodItem) => void;
  recordHumanFoodCheck: (
    food: HumanFoodItem,
    pet?: PetProfile,
    source?: 'LOCAL REFERENCE' | 'QUICK CHECK' | 'AI ANALYSIS',
    photoUri?: string
  ) => CheckHistoryItem;
  recordPetIngredientCheck: (
    ingredient: PetIngredientItem,
    pet?: PetProfile
  ) => CheckHistoryItem;
  recordLabelCheck: (result: LabelAnalysisResult) => CheckHistoryItem;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;

  isFavorite: (
    kind: 'human_food' | 'pet_ingredient' | 'pet_label',
    itemId: string
  ) => boolean;
  toggleFavorite: (
    kind: 'human_food' | 'pet_ingredient' | 'pet_label',
    itemId: string
  ) => void;

  setDefaultWeightUnit: (unit: WeightUnit) => void;
  setDefaultScanMode: (mode: 'human' | 'label') => void;
  setLanguage: (lang: LanguageCode) => void;
  activatePro: (plan: ProPlan, simulated: boolean) => void;
  restoreProStatus: () => Promise<RestoreProOutcome>;
}

const AppContext = React.createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = React.useState<PersistedState>(INITIAL_PERSISTED);
  const [hydrated, setHydrated] = React.useState(false);
  const saveTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const stateRef = useRef<PersistedState>(INITIAL_PERSISTED);
  const quotasRef = useRef<PersistedQuotas>({
    foodChecksUsed: 0,
    searchQueriesUsed: 0,
  });

  React.useEffect(() => {
    stateRef.current = state;
    quotasRef.current = {
      foodChecksUsed: state.foodChecksUsed,
      searchQueriesUsed: state.searchQueriesUsed,
    };
  }, [state]);

  // Hydrate persisted state and dedicated quotas store once on boot.
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [raw, savedQuotas] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          readQuotasSafe(),
        ]);

        if (!mounted) return;

        const parsed: Partial<PersistedState> = raw ? JSON.parse(raw) : {};
        const stateFoodUsed = normalizeCount(parsed.foodChecksUsed);
        const stateSearchUsed = normalizeCount(parsed.searchQueriesUsed);

        const mergedFoodUsed = Math.max(
          stateFoodUsed,
          savedQuotas?.foodChecksUsed ?? 0
        );
        const mergedSearchUsed = Math.max(
          stateSearchUsed,
          savedQuotas?.searchQueriesUsed ?? 0
        );

        // Backfill or synchronize the dedicated quota store if needed.
        if (
          !savedQuotas ||
          savedQuotas.foodChecksUsed !== mergedFoodUsed ||
          savedQuotas.searchQueriesUsed !== mergedSearchUsed
        ) {
          await writeQuotasSafe({
            foodChecksUsed: mergedFoodUsed,
            searchQueriesUsed: mergedSearchUsed,
          });
        }

        const nextState: PersistedState = {
          hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
          pets: Array.isArray(parsed.pets) ? parsed.pets : [],
          activePetId: parsed.activePetId ?? null,
          history: Array.isArray(parsed.history) ? parsed.history : [],
          aiFoods: Array.isArray(parsed.aiFoods) ? parsed.aiFoods : [],
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          isPro: Boolean(parsed.isPro),
          proPlan: parsed.proPlan ?? null,
          isSimulatedPro: Boolean(parsed.isSimulatedPro),
          defaultWeightUnit: parsed.defaultWeightUnit === 'kg' ? 'kg' : 'lbs',
          defaultScanMode:
            parsed.defaultScanMode === 'label' ? 'label' : 'human',
          language: isSupportedLanguage(parsed.language)
            ? parsed.language
            : detectDeviceLanguage(),
          foodChecksUsed: mergedFoodUsed,
          searchQueriesUsed: mergedSearchUsed,
        };

        quotasRef.current = {
          foodChecksUsed: mergedFoodUsed,
          searchQueriesUsed: mergedSearchUsed,
        };
        setState(nextState);
      } catch {
        // Keep defaults on parse errors, still trying to preserve quotas if readable.
        const savedQuotas = await readQuotasSafe();
        if (savedQuotas && mounted) {
          quotasRef.current = savedQuotas;
          setState((prev) => ({
            ...prev,
            foodChecksUsed: savedQuotas.foodChecksUsed,
            searchQueriesUsed: savedQuotas.searchQueriesUsed,
          }));
        }
      } finally {
        if (mounted) setHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Keep RevenueCat customer info synced on iOS/Android when configured.
  React.useEffect(() => {
    if (!hydrated || !isLiveRevenueCatAvailable()) return;

    let cancelled = false;
    let unsub: () => void = () => undefined;

    (async () => {
      const ready = await ensureRevenueCatConfigured();
      if (!ready || cancelled) return;

      const info = await getCustomerInfoSafe();
      if (info && !cancelled) {
        const active = hasActiveProEntitlement(info);
        if (shouldCancelTrialReminder(info)) {
          cancelTrialReminderNotifications().catch(() => undefined);
        }
        setState((prev) => ({
          ...prev,
          isPro: active,
          proPlan: active ? inferPlanFromCustomerInfo(info) : null,
          isSimulatedPro: false,
        }));
      }
      if (!cancelled) {
        unsub = subscribeToCustomerInfoUpdates((updated) => {
          const active = hasActiveProEntitlement(updated);
          if (shouldCancelTrialReminder(updated)) {
            cancelTrialReminderNotifications().catch(() => undefined);
          }
          setState((prev) => ({
            ...prev,
            isPro: active,
            proPlan: active ? inferPlanFromCustomerInfo(updated) : null,
            isSimulatedPro: false,
          }));
        });
      }
    })();

    return () => {
      cancelled = true;
      unsub();
    };
  }, [hydrated]);

  // Persist updates smoothly.
  React.useEffect(() => {
    if (!hydrated) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(
        () => undefined
      );
    }, 120);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state, hydrated]);

  const activePet = useMemo<PetProfile>(() => {
    if (state.pets.length === 0) return DEFAULT_FALLBACK_PET;
    return (
      state.pets.find((p) => p.id === state.activePetId) ?? state.pets[0]
    );
  }, [state.pets, state.activePetId]);

  const remainingFoodChecks = state.isPro
    ? Number.POSITIVE_INFINITY
    : Math.max(0, FREE_FOOD_CHECK_LIMIT - state.foodChecksUsed);
  const remainingSearches = state.isPro
    ? Number.POSITIVE_INFINITY
    : Math.max(0, FREE_SEARCH_LIMIT - state.searchQueriesUsed);

  const consumeFoodCheck = useCallback(() => {
    setState((prev) => {
      if (prev.isPro) return prev;
      const nextFoodUsed = prev.foodChecksUsed + 1;
      const nextQuotas: PersistedQuotas = {
        foodChecksUsed: Math.max(nextFoodUsed, quotasRef.current.foodChecksUsed),
        searchQueriesUsed: Math.max(
          prev.searchQueriesUsed,
          quotasRef.current.searchQueriesUsed
        ),
      };
      quotasRef.current = nextQuotas;
      // Persist immediately to dedicated quota key so reset/force-quit can never erase usage.
      writeQuotasSafe(nextQuotas).catch(() => undefined);
      return { ...prev, foodChecksUsed: nextQuotas.foodChecksUsed };
    });
  }, []);

  const consumeSearchQuery = useCallback(() => {
    setState((prev) => {
      if (prev.isPro) return prev;
      const nextSearchUsed = prev.searchQueriesUsed + 1;
      const nextQuotas: PersistedQuotas = {
        foodChecksUsed: Math.max(
          prev.foodChecksUsed,
          quotasRef.current.foodChecksUsed
        ),
        searchQueriesUsed: Math.max(
          nextSearchUsed,
          quotasRef.current.searchQueriesUsed
        ),
      };
      quotasRef.current = nextQuotas;
      // Persist immediately to dedicated quota key so reset/force-quit can never erase usage.
      writeQuotasSafe(nextQuotas).catch(() => undefined);
      return { ...prev, searchQueriesUsed: nextQuotas.searchQueriesUsed };
    });
  }, []);

  // Starts with an EMPTY Recent Checks history on first launch (no pre-populated item).
  const completeOnboarding = useCallback((petInput: NewPetInput): PetProfile => {
    const newPet: PetProfile = {
      ...petInput,
      id: `pet_${Date.now()}`,
      createdAt: Date.now(),
    };

    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      pets: [newPet],
      activePetId: newPet.id,
      defaultWeightUnit: newPet.weightUnit,
      history: [],
    }));
    return newPet;
  }, []);

  const resetOnboarding = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    await cancelTrialReminderNotifications();

    const storedQuotas = await readQuotasSafe();
    const prev = stateRef.current;
    const preservedQuotas: PersistedQuotas = {
      foodChecksUsed: Math.max(
        prev.foodChecksUsed,
        quotasRef.current.foodChecksUsed,
        storedQuotas?.foodChecksUsed ?? 0
      ),
      searchQueriesUsed: Math.max(
        prev.searchQueriesUsed,
        quotasRef.current.searchQueriesUsed,
        storedQuotas?.searchQueriesUsed ?? 0
      ),
    };

    const preserveRealPro = !prev.isSimulatedPro && prev.isPro;
    const nextState: PersistedState = {
      ...INITIAL_PERSISTED,
      language: prev.language,
      isPro: preserveRealPro,
      proPlan: preserveRealPro ? prev.proPlan : null,
      isSimulatedPro: false,
      foodChecksUsed: preservedQuotas.foodChecksUsed,
      searchQueriesUsed: preservedQuotas.searchQueriesUsed,
    };

    quotasRef.current = preservedQuotas;
    stateRef.current = nextState;

    // Persist BOTH immediately and NEVER delete QUOTA_STORAGE_KEY.
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextState)).catch(
        () => undefined
      ),
      writeQuotasSafe(preservedQuotas),
    ]);

    setState(nextState);
  }, []);

  const addPet = useCallback(
    (petInput: NewPetInput, makeActive = true): PetProfile => {
      const newPet: PetProfile = {
        ...petInput,
        id: `pet_${Date.now()}`,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        pets: [...prev.pets, newPet],
        activePetId: makeActive ? newPet.id : prev.activePetId ?? newPet.id,
      }));
      return newPet;
    },
    []
  );

  const updatePet = useCallback((id: string, patch: Partial<NewPetInput>) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deletePet = useCallback((id: string): boolean => {
    let deleted = false;
    setState((prev) => {
      if (prev.pets.length <= 1) return prev;
      const remaining = prev.pets.filter((p) => p.id !== id);
      if (remaining.length === prev.pets.length) return prev;
      deleted = true;
      return {
        ...prev,
        pets: remaining,
        activePetId:
          prev.activePetId === id ? remaining[0].id : prev.activePetId,
      };
    });
    return deleted;
  }, []);

  const setActivePet = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activePetId: id }));
  }, []);

  const saveAiFood = useCallback((food: HumanFoodItem) => {
    setState((prev) => ({
      ...prev,
      aiFoods: [food, ...prev.aiFoods.filter((f) => f.id !== food.id)].slice(
        0,
        60
      ),
    }));
  }, []);

  const recordHumanFoodCheck = useCallback(
    (
      food: HumanFoodItem,
      pet?: PetProfile,
      source:
        | 'LOCAL REFERENCE'
        | 'QUICK CHECK'
        | 'AI ANALYSIS' = 'LOCAL REFERENCE',
      photoUri?: string
    ): CheckHistoryItem => {
      const targetPet = pet ?? activePet;
      const rule = buildPersonalizedFoodRule(food, targetPet);
      const entry: CheckHistoryItem = {
        id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'human_food',
        itemId: food.id,
        title: food.name,
        subtitle:
          source === 'AI ANALYSIS' ? 'AI Analysis' : 'Human Food',
        emoji: food.emoji,
        verdict: rule.verdict,
        petId: targetPet.id,
        petName: targetPet.name,
        checkedAt: Date.now(),
        photoUri,
        source,
        aiFood: food.id.startsWith('ai_') ? food : undefined,
      };
      setState((prev) => {
        const deduped = prev.history.filter(
          (h) =>
            !(
              h.kind === 'human_food' &&
              h.itemId === food.id &&
              h.petId === targetPet.id
            )
        );
        return {
          ...prev,
          history: [entry, ...deduped].slice(0, 80),
        };
      });
      return entry;
    },
    [activePet]
  );

  const recordPetIngredientCheck = useCallback(
    (ingredient: PetIngredientItem, pet?: PetProfile): CheckHistoryItem => {
      const targetPet = pet ?? activePet;
      const entry: CheckHistoryItem = {
        id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'pet_ingredient',
        itemId: ingredient.id,
        title: ingredient.name,
        subtitle: `Pet Ingredient • ${ingredient.category}`,
        verdict: ingredient.verdict,
        petId: targetPet.id,
        petName: targetPet.name,
        checkedAt: Date.now(),
        source: 'LOCAL REFERENCE',
      };
      setState((prev) => {
        const deduped = prev.history.filter(
          (h) =>
            !(
              h.kind === 'pet_ingredient' &&
              h.itemId === ingredient.id &&
              h.petId === targetPet.id
            )
        );
        return {
          ...prev,
          history: [entry, ...deduped].slice(0, 80),
        };
      });
      return entry;
    },
    [activePet]
  );

  const recordLabelCheck = useCallback(
    (result: LabelAnalysisResult): CheckHistoryItem => {
      const entry: CheckHistoryItem = {
        id: `chk_lbl_${Date.now()}`,
        kind: 'pet_label',
        itemId: result.id,
        title: result.productName,
        subtitle: `Label Scan • Score ${result.score}/100`,
        verdict: result.verdict,
        score: result.score,
        petId: result.petId,
        petName: result.petName,
        checkedAt: result.createdAt,
        source: 'LABEL SCAN',
        labelResult: result,
      };
      setState((prev) => ({
        ...prev,
        history: [entry, ...prev.history].slice(0, 80),
      }));
      return entry;
    },
    []
  );

  const removeHistoryItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== id),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, history: [] }));
  }, []);

  const isFavorite = useCallback(
    (
      kind: 'human_food' | 'pet_ingredient' | 'pet_label',
      itemId: string
    ): boolean => {
      return state.favorites.includes(makeFavoriteKey(kind, itemId));
    },
    [state.favorites]
  );

  const toggleFavorite = useCallback(
    (kind: 'human_food' | 'pet_ingredient' | 'pet_label', itemId: string) => {
      const key = makeFavoriteKey(kind, itemId);
      setState((prev) => {
        const exists = prev.favorites.includes(key);
        return {
          ...prev,
          favorites: exists
            ? prev.favorites.filter((k) => k !== key)
            : [key, ...prev.favorites],
        };
      });
    },
    []
  );

  const setDefaultWeightUnit = useCallback((unit: WeightUnit) => {
    setState((prev) => ({ ...prev, defaultWeightUnit: unit }));
  }, []);

  const setDefaultScanMode = useCallback((mode: 'human' | 'label') => {
    setState((prev) => ({ ...prev, defaultScanMode: mode }));
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang }));
  }, []);

  const activatePro = useCallback((plan: ProPlan, simulated: boolean) => {
    setState((prev) => ({
      ...prev,
      isPro: true,
      proPlan: plan,
      isSimulatedPro: simulated,
    }));
  }, []);

  const restoreProStatus = useCallback(async (): Promise<RestoreProOutcome> => {
    if (isLiveRevenueCatAvailable()) {
      const result = await restorePurchasesSafe();
      if (!result.ok) {
        return {
          restored: false,
          simulated: false,
          status: 'error',
          errorDetail: result.error,
        };
      }
      if (result.isPro) {
        setState((prev) => ({
          ...prev,
          isPro: true,
          proPlan: result.plan,
          isSimulatedPro: false,
        }));
        return {
          restored: true,
          simulated: false,
          status: 'restored',
        };
      }
      return {
        restored: false,
        simulated: false,
        status: 'not_found',
      };
    }

    // Never return simulated/test-mode messages in production native builds.
    if (!__DEV__ && Platform.OS !== 'web') {
      return {
        restored: false,
        simulated: false,
        status: 'error',
      };
    }

    if (state.isPro) {
      return {
        restored: true,
        simulated: true,
        status: 'dev_already_active',
      };
    }

    return {
      restored: false,
      simulated: true,
      status: 'dev_not_found',
    };
  }, [state.isPro]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      pets: state.pets,
      activePet,
      history: state.history,
      aiFoods: state.aiFoods,
      favorites: state.favorites,
      isPro: state.isPro,
      proPlan: state.proPlan,
      isSimulatedPro: state.isSimulatedPro,
      defaultWeightUnit: state.defaultWeightUnit,
      defaultScanMode: state.defaultScanMode,
      language: state.language,
      foodChecksUsed: state.foodChecksUsed,
      searchQueriesUsed: state.searchQueriesUsed,
      remainingFoodChecks,
      remainingSearches,
      canPerformFoodCheck: state.isPro || remainingFoodChecks > 0,
      canPerformSearch: state.isPro || remainingSearches > 0,
      consumeFoodCheck,
      consumeSearchQuery,
      completeOnboarding,
      resetOnboarding,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      saveAiFood,
      recordHumanFoodCheck,
      recordPetIngredientCheck,
      recordLabelCheck,
      removeHistoryItem,
      clearHistory,
      isFavorite,
      toggleFavorite,
      setDefaultWeightUnit,
      setDefaultScanMode,
      setLanguage,
      activatePro,
      restoreProStatus,
    }),
    [
      hydrated,
      state,
      activePet,
      remainingFoodChecks,
      remainingSearches,
      consumeFoodCheck,
      consumeSearchQuery,
      completeOnboarding,
      resetOnboarding,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      saveAiFood,
      recordHumanFoodCheck,
      recordPetIngredientCheck,
      recordLabelCheck,
      removeHistoryItem,
      clearHistory,
      isFavorite,
      toggleFavorite,
      setDefaultWeightUnit,
      setDefaultScanMode,
      setLanguage,
      activatePro,
      restoreProStatus,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useI18n() {
  const { language, setLanguage } = useApp();
  const strings = useMemo<Translations>(() => getTranslations(language), [language]);
  const langMeta = useMemo(() => getLanguageMeta(language), [language]);
  const t = useCallback(
    (key: keyof Translations, vars?: Record<string, string | number>) => {
      const raw = strings[key] ?? String(key);
      return vars ? formatTemplate(raw, vars) : raw;
    },
    [strings]
  );
  const formatRelTime = useCallback(
    (timestamp: number) => formatRelativeTimeLocalized(timestamp, t),
    [t]
  );
  return { language, setLanguage, langMeta, strings, t, formatRelTime };
}
