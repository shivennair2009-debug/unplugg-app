import { Redirect, type Href } from 'expo-router';

import { useAppState } from '@/providers/app-state';

export default function IndexScreen() {
  const { onboardingComplete } = useAppState();

  return <Redirect href={(onboardingComplete ? '/(tabs)' : '/onboarding') as Href} />;
}
