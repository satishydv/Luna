
import React from 'react';
import OnboardingScreen from '../screens/Onboarding';
import { useAppContext } from '../context/AppContext';
import { router } from 'expo-router';

export default function Onboarding() {
  const { setIsOnboarded, setUserSettings, userSettings } = useAppContext();

  const handleStart = async (data: any) => {
    await setUserSettings({ ...userSettings, ...data });
    await setIsOnboarded(true);
    router.replace('/(tabs)');
  };

  return <OnboardingScreen onStart={handleStart} />;
}

