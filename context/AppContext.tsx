
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings } from '../types';

interface AppContextType {
  userSettings: UserSettings;
  setUserSettings: (settings: UserSettings) => void;
  isOnboarded: boolean;
  setIsOnboarded: (val: boolean) => void;
  loading: boolean;
}

const defaultSettings: UserSettings = { 
  avgCycleLength: 28, 
  avgPeriodLength: 5,
  lastPeriodDate: new Date().toISOString().split('T')[0],
  theme: 'dark',
  notifications: {
    period: true,
    fertileWindow: true
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userSettings, setUserSettingsState] = useState<UserSettings>(defaultSettings);
  const [isOnboarded, setIsOnboardedState] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [savedSettings, savedOnboarded] = await Promise.all([
          AsyncStorage.getItem('luna_settings'),
          AsyncStorage.getItem('luna_onboarded')
        ]);

        if (savedSettings) {
          setUserSettingsState(JSON.parse(savedSettings));
        }
        if (savedOnboarded === 'true') {
          setIsOnboardedState(true);
        }
      } catch (error) {
        console.error("Failed to load app data", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const setUserSettings = async (settings: UserSettings) => {
    setUserSettingsState(settings);
    await AsyncStorage.setItem('luna_settings', JSON.stringify(settings));
  };

  const setIsOnboarded = async (val: boolean) => {
    setIsOnboardedState(val);
    await AsyncStorage.setItem('luna_onboarded', val ? 'true' : 'false');
  };

  return (
    <AppContext.Provider value={{ userSettings, setUserSettings, isOnboarded, setIsOnboarded, loading }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

