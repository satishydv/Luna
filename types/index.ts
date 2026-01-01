
export type Screen = 'onboarding' | 'dashboard' | 'calendar' | 'ai-chat' | 'settings';

export interface UserSettings {
  avgCycleLength: number;
  avgPeriodLength: number;
  lastPeriodDate: string; // ISO string YYYY-MM-DD
  theme: 'light' | 'dark';
  notifications: {
    period: boolean;
    fertileWindow: boolean;
  };
}

export interface DailyInsight {
  id: string;
  type: 'symptom' | 'cycle' | 'info';
  title: string;
  value: string | number;
  icon: string;
  color: string;
}

export interface CycleData {
  lastPeriodStart: Date;
  avgCycleLength: number;
  avgPeriodLength: number;
}

