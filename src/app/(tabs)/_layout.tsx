import { Redirect, Tabs } from 'expo-router';

import { useGame } from '@/state/GameContext';
import { theme } from '@/theme';

export default function TabLayout() {
  const { save } = useGame();
  if (!save.profile.onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarIconStyle: { display: 'none' },
        tabBarStyle: {
          backgroundColor: theme.raised,
          borderTopColor: theme.line,
        },
        tabBarActiveTintColor: theme.amber,
        tabBarInactiveTintColor: theme.faint,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hôm nay' }} />
      <Tabs.Screen name="walk" options={{ title: 'Đi' }} />
      <Tabs.Screen name="shoe" options={{ title: 'Giày' }} />
    </Tabs>
  );
}
