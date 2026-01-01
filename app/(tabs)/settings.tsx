
import React from 'react';
import SettingsScreen from '../../screens/Settings';
import { useAppContext } from '../../context/AppContext';

export default function Settings() {
  const { userSettings, setUserSettings } = useAppContext();
  
  return <SettingsScreen settings={userSettings} onSave={setUserSettings} />;
}

