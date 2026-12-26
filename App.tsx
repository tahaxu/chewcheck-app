import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { AppProvider, useApp } from './src/context/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { initRevenueCat } from './src/services/purchasesService';
import { COLORS } from './src/theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Initialize RevenueCat immediately at app startup using process.env.EXPO_PUBLIC_RC_IOS_KEY (never hardcoded).
initRevenueCat();

const AppShell: React.FC = () => {
  const { hydrated } = useApp();

  useEffect(() => {
    initRevenueCat();
  }, []);

  useEffect(() => {
    if (hydrated) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [hydrated]);

  if (!hydrated) {
    return <View style={styles.boot} />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <AppNavigator />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
