import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { getDatabase } from '@/data';
import {
  ProfilePresenceProvider,
  useProfilePresence,
} from '@/features/profile/profile-presence';
import { useNotificationObservers } from '@/notifications/useNotificationObservers';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

function AppNavigator() {
  const tokens = useTheme();
  const { hasProfile } = useProfilePresence();
  useNotificationObservers();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: tokens.background },
      }}>
      <Stack.Protected guard={hasProfile === true} redirectTo="onboarding">
        <Stack.Screen name="index" />
        <Stack.Screen name="history" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="reading/[localDate]/[energyKind]" />
      </Stack.Protected>
      <Stack.Protected guard={hasProfile === false} redirectTo="index">
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

function AppStack() {
  const tokens = useTheme();
  const { hasProfile } = useProfilePresence();

  if (hasProfile === null) {
    return <View style={{ flex: 1, backgroundColor: tokens.background }} />;
  }

  return <AppNavigator />;
}

export default function RootLayout() {
  // Open the local database and apply pending migrations during splash.
  useEffect(() => {
    getDatabase().catch(() => {
      // Database errors are reported by the call sites that use the repository.
    });
  }, []);

  return (
    <ThemeProvider>
      <ProfilePresenceProvider>
        <AnimatedSplashOverlay />
        <AppStack />
      </ProfilePresenceProvider>
    </ThemeProvider>
  );
}
