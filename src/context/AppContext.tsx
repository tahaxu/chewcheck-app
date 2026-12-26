import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CheckHistoryItem,
  HumanFoodItem,
  LabelAnalysisResult,
  PetIngredientItem,
  PetProfile,
  ProPlan,
  WeightUnit,
} from '../types/chewcheck';
import { buildPersonalizedFoodRule } from '../data/foods';
import {
  getCustomerInfoSafe,
  hasActiveProEntitlement,
  inferPlanFromCustomerInfo,
  initRevenueCat,
  isLiveRevenueCatAvailable,
  restorePurchasesSafe,
  shouldCancelTrialReminder,
  subscribeToCustomerInfoUpdates,
} from '../services/purchasesService';
import { cancelTrialReminderNotifications } from '../services/trialNotifications';

const STORAGE_KEY = '@chewcheck/state_v1';

export const DEFAULT_FALLBACK_PET: PetProfile = {
  id: 'pet_default',
  name: 'max',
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
  favorites: string[]; // `${kind}:${itemId}`
  isPro: boolean;
  proPlan: ProPlan | null;
  isSimulatedPro: boolean;
  defaultWeightUnit: WeightUnit;
  defaultScanMode: 'human' | 'label';
}

const INITIAL_PERSISTED: PersistedState = {
  hasCompletedOnboarding: false,
  pets: [],
  activePetId: null,
  history: [],
  favorites: [],
  isPro: false,
  proPlan: null,
  isSimulatedPro: false,
  defaultWeightUnit: 'lbs',
  defaultScanMode: 'human',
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

export type NewPetInput = Omit<PetProfile, 'id' | 'createdAt'>;

interface AppContextValue {
  hydrated: boolean;
  hasCompletedOnboarding: boolean;
  pets: PetProfile[];
  activePet: PetProfile;
  history: CheckHistoryItem[];
  favorites: string[];
  isPro: boolean;
  proPlan: ProPlan | null;
  isSimulatedPro: boolean;
  defaultWeightUnit: WeightUnit;
  defaultScanMode: 'human' | 'label';

  completeOnboarding: (petInput: NewPetInput) => PetProfile;
  resetOnboarding: () => Promise<void>;

  addPet: (petInput: NewPetInput, makeActive?: boolean) => PetProfile;
  updatePet: (id: string, patch: Partial<NewPetInput>) => void;
  deletePet: (id: string) => boolean;
  setActivePet: (id: string) => void;

  recordHumanFoodCheck: (
    food: HumanFoodItem,
    pet?: PetProfile,
    source?: 'LOCAL REFERENCE' | 'QUICK CHECK'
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
  activatePro: (plan: ProPlan, simulated: boolean) => void;
  restoreProStatus: () => Promise<{
    restored: boolean;
    simulated: boolean;
    message: string;
  }>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(INITIAL_PERSISTED);
  const [hydrated, setHydrated] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted state from AsyncStorage once on boot.
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState({
            hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
            pets: Array.isArray(parsed.pets) ? parsed.pets : [],
            activePetId: parsed.activePetId ?? null,
            history: Array.isArray(parsed.history) ? parsed.history : [],
            favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
            isPro: Boolean(parsed.isPro),
            proPlan: parsed.proPlan ?? null,
            isSimulatedPro: Boolean(parsed.isSimulatedPro),
            defaultWeightUnit: parsed.defaultWeightUnit === 'kg' ? 'kg' : 'lbs',
            defaultScanMode:
              parsed.defaultScanMode === 'label' ? 'label' : 'human',
          });
        }
      } catch {
        // Keep clean defaults if storage cannot be parsed.
      } finally {
        if (mounted) setHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Safely initialize RevenueCat when public keys are configured.
  useEffect(() => {
    if (!hydrated || !isLiveRevenueCatAvailable()) return;
    if (!initRevenueCat()) return;

    let unsub: () => void = () => undefined;
    (async () => {
      const info = await getCustomerInfoSafe();
      if (info) {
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
    })();

    return () => {
      unsub();
    };
  }, [hydrated]);

  // Persist updates to AsyncStorage smoothly.
  useEffect(() => {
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

  const completeOnboarding = useCallback((petInput: NewPetInput): PetProfile => {
    const newPet: PetProfile = {
      ...petInput,
      id: `pet_${Date.now()}`,
      createdAt: Date.now(),
    };
    const starterCheck: CheckHistoryItem = {
      id: `chk_welcome_${Date.now()}`,
      kind: 'human_food',
      itemId: 'chocolate',
      title: 'Chocolate (Dark / Milk)',
      subtitle: 'Human Food',
      emoji: '🍫',
      verdict: 'avoid',
      petId: newPet.id,
      petName: newPet.name,
      checkedAt: Date.now(),
      source: 'LOCAL REFERENCE',
    };

    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      pets: [newPet],
      activePetId: newPet.id,
      defaultWeightUnit: newPet.weightUnit,
      history: prev.history.length > 0 ? prev.history : [starterCheck],
    }));
    return newPet;
  }, []);

  const resetOnboarding = useCallback(async () => {
    await cancelTrialReminderNotifications();
    await AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
    setState(INITIAL_PERSISTED);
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

  const recordHumanFoodCheck = useCallback(
    (
      food: HumanFoodItem,
      pet?: PetProfile,
      source: 'LOCAL REFERENCE' | 'QUICK CHECK' = 'LOCAL REFERENCE'
    ): CheckHistoryItem => {
      const targetPet = pet ?? activePet;
      const rule = buildPersonalizedFoodRule(food, targetPet);
      const entry: CheckHistoryItem = {
        id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'human_food',
        itemId: food.id,
        title: food.name,
        subtitle: 'Human Food',
        emoji: food.emoji,
        verdict: rule.verdict,
        petId: targetPet.id,
        petName: targetPet.name,
        checkedAt: Date.now(),
        source,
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

  const activatePro = useCallback((plan: ProPlan, simulated: boolean) => {
    setState((prev) => ({
      ...prev,
      isPro: true,
      proPlan: plan,
      isSimulatedPro: simulated,
    }));
  }, []);

  const restoreProStatus = useCallback(async () => {
    if (isLiveRevenueCatAvailable()) {
      const result = await restorePurchasesSafe();
      if (!result.ok) {
        return {
          restored: false,
          simulated: false,
          message: result.error || 'Could not reach the App Store right now.',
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
          message: 'Your ChewCheck Pro subscription has been restored.',
        };
      }
      return {
        restored: false,
        simulated: false,
        message: 'No active ChewCheck Pro subscription was found for this account.',
      };
    }

    if (state.isPro) {
      return {
        restored: true,
        simulated: true,
        message: 'ChewCheck Pro is already active in simulated test mode.',
      };
    }

    return {
      restored: false,
      simulated: true,
      message:
        'Simulated mode: no prior test purchase found. Use "Start Free Trial / Continue" to activate a test plan.',
    };
  }, [state.isPro]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      pets: state.pets,
      activePet,
      history: state.history,
      favorites: state.favorites,
      isPro: state.isPro,
      proPlan: state.proPlan,
      isSimulatedPro: state.isSimulatedPro,
      defaultWeightUnit: state.defaultWeightUnit,
      defaultScanMode: state.defaultScanMode,
      completeOnboarding,
      resetOnboarding,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      recordHumanFoodCheck,
      recordPetIngredientCheck,
      recordLabelCheck,
      removeHistoryItem,
      clearHistory,
      isFavorite,
      toggleFavorite,
      setDefaultWeightUnit,
      setDefaultScanMode,
      activatePro,
      restoreProStatus,
    }),
    [
      hydrated,
      state,
      activePet,
      completeOnboarding,
      resetOnboarding,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      recordHumanFoodCheck,
      recordPetIngredientCheck,
      recordLabelCheck,
      removeHistoryItem,
      clearHistory,
      isFavorite,
      toggleFavorite,
      setDefaultWeightUnit,
      setDefaultScanMode,
      activatePro,
      restoreProStatus,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
