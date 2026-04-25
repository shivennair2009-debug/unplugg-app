import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Redirect, Tabs, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { LiquidGlassPanel } from '@/components/liquid-glass';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppState } from '@/providers/app-state';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { onboardingComplete } = useAppState();

  if (!onboardingComplete) {
    return <Redirect href={'/onboarding' as Href} />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].muted,
        headerShown: false,
        tabBarButton: HapticTab,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarBackground: () => <LiquidGlassPanel style={styles.tabBarBackground} />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="view-grid-outline" size={24} />,
        }}
      />
      <Tabs.Screen
        name="focus"
        options={{
          title: 'Focus',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="timer-outline" size={24} />,
        }}
      />
      <Tabs.Screen
        name="rewards"
        options={{
          title: 'Mind Garden',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="flower-tulip-outline" size={24} />,
        }}
      />
      <Tabs.Screen
        name="detox"
        options={{
          title: 'Detox',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="youtube" size={24} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons color={color} name="tune-variant" size={24} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    height: 62,
    borderTopWidth: 0,
    backgroundColor: 'transparent',
    elevation: 0,
  },
  tabBarBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
  },
});
