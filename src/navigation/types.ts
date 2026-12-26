import { AgeStage, LabelAnalysisResult, PetSpecies, WeightUnit } from '../types/chewcheck';

export interface PetDraft {
  mode: 'onboarding' | 'add' | 'edit';
  editPetId?: string;
  species: PetSpecies;
  name: string;
  ageStage: AgeStage;
  weight: number;
  weightUnit: WeightUnit;
  breed?: string;
  allergies: string[];
  tags: string[];
}

export type MainTabParamList = {
  Home: undefined;
  Search: { initialQuery?: string } | undefined;
  History: undefined;
  Pets: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  OnboardingPetSpecies:
    | {
        mode?: 'onboarding' | 'add' | 'edit';
        editPetId?: string;
      }
    | undefined;
  OnboardingPetBasics: { draft: PetDraft };
  OnboardingAllergies: { draft: PetDraft };
  OnboardingSetup: { draft: PetDraft };
  Paywall: { fromOnboarding?: boolean } | undefined;
  MainTabs: { screen?: keyof MainTabParamList } | undefined;
  Scan: { mode?: 'human' | 'label' } | undefined;
  HumanFoodResult: {
    itemType: 'human_food' | 'pet_ingredient';
    itemId: string;
    source?: 'LOCAL REFERENCE' | 'QUICK CHECK' | 'AI ANALYSIS';
    overrideSpecies?: PetSpecies;
    photoUri?: string;
    aiFood?: import('../types/chewcheck').HumanFoodItem;
  };
  LabelResult: { result: LabelAnalysisResult };
  EmergencyInfo: { foodName?: string } | undefined;
  Settings: undefined;
};
