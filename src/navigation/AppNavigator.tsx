import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList, RootStackParamList } from './types';
import { useApp } from '../context/AppContext';
import { BottomTabBar } from '../components/BottomTabBar';

import { WelcomeScreen } from '../screens/WelcomeScreen';
import { OnboardingPetSpeciesScreen } from '../screens/OnboardingPetSpeciesScreen';
import { OnboardingPetBasicsScreen } from '../screens/OnboardingPetBasicsScreen';
import { OnboardingAllergiesScreen } from '../screens/OnboardingAllergiesScreen';
import { OnboardingSetupScreen } from '../screens/OnboardingSetupScreen';
import { PaywallScreen } from '../screens/PaywallScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { PetsScreen } from '../screens/PetsScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { HumanFoodResultScreen } from '../screens/HumanFoodResultScreen';
import { LabelResultScreen } from '../screens/LabelResultScreen';
import { EmergencyInfoScreen } from '../screens/EmergencyInfoScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabsNavigator: React.FC = () => {
  const { defaultScanMode } = useApp();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <BottomTabBar
          {...props}
          onPressScan={() => {
            const parent = props.navigation.getParent();
            if (parent) {
              parent.navigate('Scan', { mode: defaultScanMode });
            }
          }}
        />
      )}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Pets" component={PetsScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { hasCompletedOnboarding } = useApp();

  return (
    <Stack.Navigator
      initialRouteName={hasCompletedOnboarding ? 'MainTabs' : 'Welcome'}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen
        name="OnboardingPetSpecies"
        component={OnboardingPetSpeciesScreen}
      />
      <Stack.Screen
        name="OnboardingPetBasics"
        component={OnboardingPetBasicsScreen}
      />
      <Stack.Screen
        name="OnboardingAllergies"
        component={OnboardingAllergiesScreen}
      />
      <Stack.Screen
        name="OnboardingSetup"
        component={OnboardingSetupScreen}
      />
      <Stack.Screen
        name="Paywall"
        component={PaywallScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="HumanFoodResult"
        component={HumanFoodResultScreen}
      />
      <Stack.Screen name="LabelResult" component={LabelResultScreen} />
      <Stack.Screen name="EmergencyInfo" component={EmergencyInfoScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
};
