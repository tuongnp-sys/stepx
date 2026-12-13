import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { GameProvider, useGame } from '@/state/GameContext';
import { theme } from '@/theme';

function RootStack() {
  const { ready } = useGame();
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.amber} />
      </View>
    );
  }
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.bg },
        }}
      >
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="story" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GameProvider>
      <RootStack />
    </GameProvider>
  );
}
