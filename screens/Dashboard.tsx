
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Dimensions, 
  Platform, 
  Modal,
  Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Svg, Circle } from 'react-native-svg';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withRepeat, 
  withSequence,
  Easing
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MotionWrapper from '../components/MotionWrapper';
import EnergyWaveChart from '../components/EnergyWaveChart';
import { getCycleInsight, predictFutureSymptoms } from '../services/geminiService';
import { UserSettings } from '../types';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const { width, height } = Dimensions.get('window');

interface PhaseInfo {
  name: string;
  days: string;
  description: string;
  tips: string[];
  color: string;
}

const SYMPTOM_ICONS: Record<string, string> = {
  'Cramps': '🩸',
  'Headache': '🤕',
  'Bloating': '🎈',
  'Acne': '✨',
  'Backache': '🦴',
  'Nausea': '🤢',
  'Fatigue': '🥱'
};

const PHASE_DETAILS: Record<string, PhaseInfo> = {
  menstruation: {
    name: "Menstruation",
    days: "Days 1–5",
    description: "Your uterine lining sheds as estrogen and progesterone levels hit their lowest point. This is a time for internal reflection and physical recovery.",
    tips: ["Prioritize sleep", "Focus on iron-rich foods", "Gentle movement like stretching"],
    color: "#f43f5e"
  },
  follicular: {
    name: "Follicular Phase",
    days: "Days 1–13",
    description: "Estrogen levels rise to prepare an egg for release. Your energy and mood typically begin to climb during this upward phase of your cycle.",
    tips: ["Start new projects", "Strength training", "Complex carbohydrates"],
    color: "#fafafa"
  },
  fertile: {
    name: "Fertile Window",
    days: "Days 10–15",
    description: "High estrogen and surging LH levels create the optimal window for conception. You likely feel more social, vibrant, and energetic.",
    tips: ["High-intensity workouts", "Networking and social events", "Healthy fats for hormone support"],
    color: "#7c3aed"
  },
  ovulation: {
    name: "Ovulation",
    days: "Day 14",
    description: "The peak of your cycle where an egg is released. This 24-hour window represents your highest energy and biological vitality.",
    tips: ["Channel peak energy", "Light, fresh meals", "Listen to your body's signals"],
    color: "#D4FF44"
  },
  luteal: {
    name: "Luteal Phase",
    days: "Days 15–28",
    description: "Progesterone rises to support a potential pregnancy. If not pregnant, levels drop, which can lead to common pre-menstrual symptoms.",
    tips: ["Magnesium for relaxation", "Reduce caffeine", "Focus on completion over starting"],
    color: "#fbbf24"
  }
};

const Dashboard: React.FC = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  const [insight, setInsight] = useState<string>("Analyzing your cycle data...");
  const [forecast, setForecast] = useState<string>("Predicting upcoming body signals...");
  const [isInsightExpanded, setIsInsightExpanded] = useState(false);
  const [isLoggerOpen, setIsLoggerOpen] = useState(false);
  const [isReminderDismissed, setIsReminderDismissed] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState<PhaseInfo | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  
  const cycleLength = settings?.avgCycleLength || 28;
  
  const calculateCurrentDay = (lastDate?: string) => {
    if (!lastDate) return 13;
    const last = new Date(lastDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - last.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return (diffDays % cycleLength) + 1;
  };

  const [currentDay, setCurrentDay] = useState(13);
  
  const isLate = currentDay > cycleLength;
  const daysLate = isLate ? currentDay - cycleLength : 0;

  interface DayLog {
    flow?: 'light' | 'medium' | 'heavy';
    symptoms: string[];
    mood?: string;
    date: string;
  }

  const [todayLog, setTodayLog] = useState<DayLog>({ 
    symptoms: [], 
    date: new Date().toISOString().split('T')[0] 
  });

  const radius = 115; 
  const circumference = 2 * Math.PI * radius;

  const pulseValue = useSharedValue(1);

  useEffect(() => {
    pulseValue.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    const loadData = async () => {
      const savedSettings = await AsyncStorage.getItem('luna_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        setCurrentDay(calculateCurrentDay(parsed.lastPeriodDate));
      }

      const savedLogs = await AsyncStorage.getItem('luna_logs');
      if (savedLogs) {
        const parsedLogs = JSON.parse(savedLogs);
        const todayKey = new Date().toISOString().split('T')[0];
        if (parsedLogs[todayKey]) {
          setTodayLog(parsedLogs[todayKey]);
        }
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const fetchInsight = async () => {
      const result = await getCycleInsight(todayLog.symptoms, currentDay);
      setInsight(result || (isLate 
        ? "Your period is currently late. Stress or hormonal changes can affect regularity." 
        : "Your body is preparing for ovulation. Energy levels might peak soon."));
      
      const savedLogs = await AsyncStorage.getItem('luna_logs');
      const pastLogs = savedLogs ? Object.values(JSON.parse(savedLogs)).slice(-5) : [];
      const forecastResult = await predictFutureSymptoms(pastLogs, currentDay);
      setForecast(forecastResult);
    };
    fetchInsight();
  }, [todayLog.symptoms, currentDay, isLate]);

  const saveLog = async (log: DayLog) => {
    const savedLogs = await AsyncStorage.getItem('luna_logs');
    const parsedLogs = savedLogs ? JSON.parse(savedLogs) : {};
    const todayKey = new Date().toISOString().split('T')[0];
    
    parsedLogs[todayKey] = log;
    await AsyncStorage.setItem('luna_logs', JSON.stringify(parsedLogs));
    setTodayLog(log);
    setIsLoggerOpen(false);
  };

  const toggleSymptom = (symptom: string) => {
    setTodayLog(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom) 
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  const getSegmentProps = (startDay: number, dayCount: number) => {
    const dashLength = (dayCount / cycleLength) * circumference;
    const offset = - (startDay / cycleLength) * circumference;
    return {
      strokeDasharray: `${dashLength} ${circumference - dashLength}`,
      strokeDashoffset: offset
    };
  };

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 3 + i);
    return {
      day: d.getDate(),
      weekday: d.toLocaleString('en-US', { weekday: 'narrow' }),
      isToday: i === 3,
      isPeriod: false 
    };
  });

  const hasLoggedToday = todayLog.flow || todayLog.symptoms.length > 0 || todayLog.mood;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Late Alert Banner */}
        {isLate && (
          <MotionWrapper type="fade-in" delay={100} style={styles.alertBannerContainer}>
            <View style={[styles.alertBanner, { backgroundColor: '#f59e0b' }]}>
              <View style={styles.alertLeft}>
                <View style={styles.alertIconBg}>
                  <Ionicons name="warning" size={20} color="#f59e0b" />
                </View>
                <View>
                  <Text style={[styles.alertBadge, { fontFamily: Typography.sans.extraBold }]}>ATTENTION NEEDED</Text>
                  <Text style={[styles.alertText, { fontFamily: Typography.sans.bold }]}>Your period is {daysLate} days late</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setIsLoggerOpen(true)} style={styles.alertBtn}>
                <Text style={[styles.alertBtnText, { fontFamily: Typography.sans.extraBold }]}>LOG NOW</Text>
              </TouchableOpacity>
            </View>
          </MotionWrapper>
        )}

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Ionicons name="menu-outline" size={32} color={theme.textMuted} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <Text style={[styles.brand, { color: theme.text, fontFamily: Typography.display.extraBold }]}>LUNA</Text>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="calendar-outline" size={24} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Log Reminder */}
        {!hasLoggedToday && !isReminderDismissed && (
          <MotionWrapper type="fade-in" style={styles.reminderContainer}>
            <View style={[styles.reminderCard, { backgroundColor: theme.cardAlt, borderColor: theme.accent + '33' }]}>
              <TouchableOpacity style={styles.reminderContent} onPress={() => setIsLoggerOpen(true)}>
                <View style={[styles.reminderIcon, { backgroundColor: theme.accent + '1A' }]}>
                  <Ionicons name="create-outline" size={24} color={theme.accent} />
                </View>
                <View>
                  <Text style={[styles.reminderTitle, { color: theme.accent, fontFamily: Typography.sans.extraBold }]}>LOG DAILY VITALS</Text>
                  <Text style={[styles.reminderSub, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>Keep your cycle predictions accurate.</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setIsReminderDismissed(true)}>
                <Ionicons name="close-outline" size={20} color={theme.textMuted} />
              </TouchableOpacity>
            </View>
          </MotionWrapper>
        )}

        {/* Date Strip */}
        <View style={styles.dateStrip}>
          <View style={[styles.dateContainer, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
            {dates.map((item, idx) => (
              <View key={idx} style={styles.dateItem}>
                <View style={[
                  styles.datePill,
                  item.isToday && { backgroundColor: theme.accent, transform: [{ scale: 1.1 }] }
                ]}>
                  <Text style={[styles.dateDay, { color: item.isToday ? '#000' : theme.text, fontFamily: Typography.sans.extraBold }]}>{item.day}</Text>
                  <Text style={[styles.dateWeek, { color: item.isToday ? 'rgba(0,0,0,0.7)' : theme.textMuted, fontFamily: Typography.sans.bold }]}>{item.weekday}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Progress Ring */}
        <View style={styles.ringSection}>
          <Animated.View style={[styles.ringWrapper, ringAnimatedStyle]}>
            <Svg width={300} height={300} viewBox="0 0 300 300" style={{ transform: [{ rotate: '-90deg' }] }}>
              {/* Background Track */}
              <Circle 
                cx="150" cy="150" r={radius} 
                stroke={theme.text} strokeWidth="10" strokeOpacity={0.05}
                fill="transparent"
                onPress={() => setSelectedPhase(currentDay <= 14 ? PHASE_DETAILS.follicular : PHASE_DETAILS.luteal)}
              />
              
              {/* Menstruation Segment */}
              <Circle 
                cx="150" cy="150" r={radius} 
                stroke="#f43f5e" strokeWidth="14" 
                {...getSegmentProps(0, 5)} 
                strokeLinecap="round" fill="transparent" strokeOpacity={isLate ? 0.1 : 0.8}
                onPress={() => setSelectedPhase(PHASE_DETAILS.menstruation)}
              />
              
              {/* Fertile Window Segment */}
              <Circle 
                cx="150" cy="150" r={radius} 
                stroke="#7c3aed" strokeWidth="14" 
                {...getSegmentProps(10, 6)} 
                strokeLinecap="round" fill="transparent" strokeOpacity={isLate ? 0.1 : 0.8}
                onPress={() => setSelectedPhase(PHASE_DETAILS.fertile)}
              />

              {/* Ovulation Marker */}
              <Circle 
                cx="150" cy="150" r={radius} 
                stroke="#D4FF44" strokeWidth="14" 
                {...getSegmentProps(13.5, 1)} 
                strokeLinecap="round" fill="transparent" strokeOpacity={isLate ? 0.1 : 0.9}
                onPress={() => setSelectedPhase(PHASE_DETAILS.ovulation)}
              />

              {/* Current Progress Marker */}
              {isLate ? (
                <Circle 
                  cx="150" cy="150" r={radius} 
                  stroke="#f59e0b" strokeWidth="26" 
                  strokeDasharray={`${circumference} 0`} strokeLinecap="round" fill="transparent" 
                />
              ) : (
                <Circle 
                  cx="150" cy="150" r={radius} 
                  stroke="#D4FF44" strokeWidth="20" 
                  {...getSegmentProps(currentDay > (cycleLength - 0.5) ? cycleLength - 0.5 : currentDay, 0.5)} 
                  strokeLinecap="round" fill="transparent" 
                />
              )}
            </Svg>

            <View style={styles.ringTextContainer} pointerEvents="none">
              {isLate ? (
                <>
                  <View style={[styles.lateBadge, { backgroundColor: '#f59e0b' }]}>
                    <Text style={[styles.lateBadgeText, { fontFamily: Typography.sans.extraBold }]}>LATE ALERT</Text>
                  </View>
                  <Text style={[styles.dayValue, { color: '#f59e0b', fontFamily: Typography.display.extraBold }]}>{daysLate}</Text>
                  <Text style={[styles.phaseLabel, { color: theme.text, fontFamily: Typography.sans.bold }]}>DAYS PAST</Text>
                </>
              ) : (
                <>
                  <Text style={[styles.labelMuted, { fontFamily: Typography.sans.extraBold }]}>CYCLE DAY</Text>
                  <Text style={[styles.dayValue, { color: theme.text, fontFamily: Typography.display.extraBold }]}>{currentDay}</Text>
                  <Text style={[styles.phaseLabel, { color: theme.textMuted, fontFamily: Typography.sans.bold }]}>
                    {currentDay > 14 ? 'LUTEAL PHASE' : 'FOLLICULAR'}
                  </Text>
                </>
              )}
            </View>
          </Animated.View>
        </View>

        {/* Suggestion 1: Hormonal Energy Forecast */}
        <View style={{ paddingHorizontal: 24 }}>
          <EnergyWaveChart currentDay={currentDay} cycleLength={cycleLength} />
        </View>

        {/* Insights */}
        <View style={styles.insightsSection}>
          <View style={styles.insightsHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: Typography.display.extraBold }]}>Daily Insights</Text>
            <TouchableOpacity 
              onPress={() => setCurrentDay(prev => prev > cycleLength ? calculateCurrentDay(settings?.lastPeriodDate) : cycleLength + 5)}
              style={[styles.debugBtn, { borderColor: isLate ? '#f59e0b44' : theme.border, backgroundColor: isLate ? '#f59e0b11' : 'transparent' }]}
            >
              <Text style={[styles.debugBtnText, { color: isLate ? '#f59e0b' : theme.textMuted, fontFamily: Typography.sans.extraBold }]}>
                {isLate ? 'RESET VIEW' : 'DEBUG LATE'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
            <TouchableOpacity onPress={() => setIsLoggerOpen(true)} style={[styles.insightCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={styles.cardIcons}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(236, 72, 153, 0.2)' }]}><Text style={{fontSize: 20, fontFamily: 'PlusJakartaSans-Medium'}}>☕</Text></View>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(59, 130, 246, 0.2)', transform: [{rotate: '12deg'}] }]}><Text style={{fontSize: 20, fontFamily: 'PlusJakartaSans-Medium'}}>☀️</Text></View>
              </View>
              <View style={[styles.addBtn, { backgroundColor: theme.accent }]}>
                <Text style={[styles.addBtnText, { fontFamily: Typography.sans.extraBold }]}>+</Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.insightCard, { backgroundColor: '#7c3aed' }]}>
              <View>
                <Text style={[styles.cardStatLabel, { fontFamily: Typography.sans.extraBold, color: 'rgba(255,255,255,0.7)' }]}>CHANCE OF</Text>
                <Text style={[styles.cardStatValueSmall, { fontFamily: Typography.display.extraBold, color: '#fff' }]}>Conception</Text>
                <View style={styles.statBar} />
              </View>
              <Text style={[styles.statValue, { fontFamily: Typography.display.extraBold, fontSize: 48 }]}>
                {currentDay >= 10 && currentDay <= 16 ? 'HIGH' : 'LOW'}
              </Text>
            </View>

            <View style={[styles.insightCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={styles.cardIcons}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}><Text style={{fontSize: 20}}>💧</Text></View>
              </View>
              <View>
                <Text style={[styles.cardStatLabel, { fontFamily: Typography.sans.extraBold, color: theme.textMuted }]}>HYDRATION</Text>
                <Text style={[styles.statValue, { fontFamily: Typography.display.extraBold, color: theme.text, fontSize: 42 }]}>1.2<Text style={{fontSize: 14, color: theme.textMuted}}>L</Text></Text>
              </View>
            </View>

            <View style={[styles.insightCard, { backgroundColor: '#f43f5e' }]}>
              <View>
                <Text style={[styles.cardStatLabel, { fontFamily: Typography.sans.extraBold, color: 'rgba(255,255,255,0.7)' }]}>NEXT PERIOD</Text>
                <View style={styles.statBar} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text style={[styles.statValue, { fontFamily: Typography.display.extraBold, fontSize: 64 }]}>
                  {cycleLength - currentDay > 0 ? cycleLength - currentDay : 0}
                </Text>
                <Text style={{ color: '#fff', fontFamily: Typography.sans.bold, marginLeft: 4 }}>DAYS</Text>
              </View>
            </View>

            <View style={[styles.insightCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={styles.cardIcons}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(168, 85, 247, 0.1)' }]}><Text style={{fontSize: 20}}>😴</Text></View>
              </View>
              <View>
                <Text style={[styles.cardStatLabel, { fontFamily: Typography.sans.extraBold, color: theme.textMuted }]}>SLEEP</Text>
                <Text style={[styles.statValue, { fontFamily: Typography.display.extraBold, color: theme.text, fontSize: 42 }]}>7.5<Text style={{fontSize: 14, color: theme.textMuted}}>HRS</Text></Text>
              </View>
            </View>
          </ScrollView>

          {/* Suggestion 3: AI-Powered Symptom Forecasting */}
          <MotionWrapper type="fade-up" delay={200}>
            <View style={[styles.forecastCard, { backgroundColor: '#1c1c1f', borderColor: theme.accent + '33' }]}>
              <View style={styles.forecastHeader}>
                <Ionicons name="sparkles" size={18} color={theme.accent} />
                <Text style={[styles.forecastTitle, { color: theme.accent, fontFamily: Typography.sans.extraBold }]}>FUTURE FORECAST</Text>
              </View>
              <Text style={[styles.forecastText, { color: '#fff', fontFamily: Typography.sans.medium }]}>
                {forecast}
              </Text>
            </View>
          </MotionWrapper>

          {/* AI Card */}
          <TouchableOpacity 
            onPress={() => setIsInsightExpanded(!isInsightExpanded)} 
            style={[
              styles.aiCard, 
              { backgroundColor: theme.cardAlt, borderColor: isInsightExpanded ? theme.text : theme.border },
              isLate && { borderColor: '#f59e0b33' }
            ]}
          >
            <View style={styles.aiCardHeader}>
              <View style={styles.aiBrandGroup}>
                <View style={[styles.aiBadge, { backgroundColor: isLate ? '#f59e0b' : '#7c3aed' }]}>
                  <Text style={[styles.aiBadgeText, { fontFamily: Typography.sans.extraBold }]}>AI</Text>
                </View>
                <Text style={[styles.aiLabel, { color: isLate ? '#f59e0b' : '#7c3aed', fontFamily: Typography.sans.extraBold }]}>LUNA INTELLIGENCE</Text>
              </View>
              <Ionicons 
                name={isInsightExpanded ? "chevron-up" : "chevron-down"} 
                size={24} 
                color={isInsightExpanded ? (isLate ? '#f59e0b' : '#7c3aed') : theme.textMuted} 
              />
            </View>
            <Text style={[styles.aiInsight, { color: theme.text, fontFamily: Typography.sans.medium }]} numberOfLines={isInsightExpanded ? undefined : 2}>
              "{insight}"
            </Text>
            {isInsightExpanded && (
              <View style={styles.aiExpanded}>
                <View style={[styles.divider, { backgroundColor: isLate ? '#f59e0b22' : '#7c3aed22' }]} />
                <Text style={[styles.aiDetail, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>
                  Predictions are based on your baseline averages. Log symptoms regularly to increase accuracy.
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Phase Overlay */}
      <Modal visible={!!selectedPhase} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedPhase(null)}>
          <View style={[styles.modalContent, { backgroundColor: '#1c1c1f' }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <View style={[styles.phaseIndicator, { backgroundColor: selectedPhase?.color }]} />
                <View style={{ flex: 1 }}>
                  <Text 
                    style={[styles.modalTitle, { fontFamily: Typography.display.extraBold }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {selectedPhase?.name}
                  </Text>
                  <Text style={[styles.modalDays, { color: selectedPhase?.color, fontFamily: Typography.sans.extraBold }]}>{selectedPhase?.days}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setSelectedPhase(null)} style={styles.modalClose}>
                <Ionicons name="close" size={28} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.modalSection}>
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>PHASE INTELLIGENCE</Text>
                <Text style={[styles.phaseDesc, { fontFamily: Typography.sans.medium }]}>"{selectedPhase?.description}"</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>LUNA WELLNESS TIPS</Text>
                <View style={styles.tipsList}>
                  {selectedPhase?.tips.map((tip, idx) => (
                    <View key={idx} style={styles.tipItem}>
                      <View style={[styles.tipDot, { backgroundColor: selectedPhase?.color }]} />
                      <Text style={[styles.tipText, { fontFamily: Typography.sans.bold }]}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <TouchableOpacity onPress={() => setSelectedPhase(null)} style={styles.dismissBtn}>
                <Text style={[styles.dismissBtnText, { fontFamily: Typography.sans.extraBold }]}>DISMISS</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      {/* Logger Modal */}
      <Modal visible={isLoggerOpen} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setIsLoggerOpen(false)}>
          <View style={[styles.modalContent, { backgroundColor: '#1c1c1f' }]}>
            <View style={styles.modalHandle} />
            
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalDate, { fontFamily: Typography.display.extraBold }]}>Today</Text>
                <Text style={[styles.modalSubLabel, { fontFamily: Typography.sans.extraBold }]}>LOG DAILY HEALTH</Text>
              </View>
              <TouchableOpacity onPress={() => setIsLoggerOpen(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.modalSection}>
                <View style={styles.sectionTitleGroup}>
                  <View style={[styles.sectionBar, { backgroundColor: '#f43f5e' }]} />
                  <Text style={[styles.sectionTitleText, { fontFamily: Typography.sans.extraBold }]}>MENSTRUAL FLOW</Text>
                </View>
                <View style={styles.modalGrid}>
                  {(['light', 'medium', 'heavy'] as const).map(f => (
                    <TouchableOpacity 
                      key={f} 
                      onPress={() => setTodayLog(prev => ({ ...prev, flow: prev.flow === f ? undefined : f }))}
                      style={[styles.modalGridItem, todayLog.flow === f && { backgroundColor: '#f43f5e', borderColor: '#f43f5e' }]}
                    >
                      <Text style={[styles.modalGridText, { fontFamily: Typography.sans.extraBold }, todayLog.flow === f && { color: '#fff' }]}>{f.toUpperCase()}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.modalSection}>
                <View style={styles.sectionTitleGroup}>
                  <View style={[styles.sectionBar, { backgroundColor: '#7c3aed' }]} />
                  <Text style={[styles.sectionTitleText, { fontFamily: Typography.sans.extraBold }]}>DAILY SYMPTOMS</Text>
                </View>
                <View style={styles.modalTagCloud}>
                  {Object.keys(SYMPTOM_ICONS).map(s => (
                    <TouchableOpacity 
                      key={s} 
                      onPress={() => toggleSymptom(s)}
                      style={[styles.modalTag, todayLog.symptoms.includes(s) && { backgroundColor: '#7c3aed', borderColor: '#7c3aed' }]}
                    >
                      <Text style={styles.modalTagIcon}>{SYMPTOM_ICONS[s]}</Text>
                      <Text style={[styles.modalTagText, { fontFamily: Typography.sans.extraBold }, todayLog.symptoms.includes(s) && { color: '#fff' }]}>{s.toUpperCase()}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.modalSection}>
                <View style={styles.sectionTitleGroup}>
                  <View style={[styles.sectionBar, { backgroundColor: theme.accent }]} />
                  <Text style={[styles.sectionTitleText, { fontFamily: Typography.sans.extraBold }]}>MOOD TRACKING</Text>
                </View>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  contentContainerStyle={styles.moodGrid}
                >
                  {['😊', '😔', '⚡', '😴', '🧘', '💖', '🌈', '🍕'].map((m, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => setTodayLog(prev => ({ ...prev, mood: prev.mood === m ? undefined : m }))}
                      style={[styles.moodItem, todayLog.mood === m && { backgroundColor: '#27272a', borderColor: theme.accent }]}
                    >
                      <Text style={[styles.moodEmoji, todayLog.mood !== m && { opacity: 0.5 }]}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity onPress={() => setIsLoggerOpen(false)} style={styles.footerBtnDiscard}>
                <Text style={[styles.footerBtnDiscardText, { fontFamily: Typography.sans.extraBold }]}>DISCARD</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => saveLog(todayLog)} style={[styles.footerBtnConfirm, { backgroundColor: theme.accent }]}>
                <Text style={[styles.footerBtnConfirmText, { fontFamily: Typography.sans.extraBold }]}>SAVE LOG</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  alertBannerContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    zIndex: 40,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#fbbf24',
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  alertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  alertIconBg: {
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 12,
  },
  alertBadge: {
    fontSize: 11,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  alertText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
    opacity: 0.9,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  alertBtn: {
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  alertBtnText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  brand: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -1,
    fontFamily: 'Syne-ExtraBold',
  },
  iconBtn: {
    padding: 8,
  },
  reminderContainer: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
  reminderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  reminderSub: {
    fontSize: 10,
    fontWeight: '500',
    fontFamily: 'PlusJakartaSans-Medium',
  },
  dateStrip: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 40,
    borderWidth: 1,
  },
  dateItem: {
    flex: 1,
    alignItems: 'center',
  },
  datePill: {
    width: 48,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  dateWeek: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  ringSection: {
    height: 340,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringWrapper: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelMuted: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 4,
    marginBottom: 8,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  dayValue: {
    fontSize: 96,
    fontWeight: '900',
    letterSpacing: -4,
    lineHeight: 96,
    fontFamily: 'Syne-ExtraBold',
  },
  phaseLabel: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  lateBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  lateBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  insightsSection: {
    paddingHorizontal: 24,
    marginTop: 32,
    gap: 24,
  },
  insightsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -1,
    fontFamily: 'Syne-ExtraBold',
  },
  debugBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  debugBtnText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  cardsScroll: {
    gap: 24,
    paddingBottom: 8,
  },
  insightCard: {
    width: 190,
    height: 240,
    borderRadius: 48,
    padding: 28,
    borderWidth: 1,
    justifyContent: 'space-between',
  },
  cardIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 64,
    height: 64,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 40,
    fontWeight: '900',
    color: '#000',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  cardStatLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  cardStatValueSmall: {
    fontSize: 18,
    marginTop: 2,
  },
  statBar: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    marginTop: 8,
  },
  statValue: {
    fontSize: 72,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'Syne-ExtraBold',
  },
  forecastCard: {
    width: '100%',
    padding: 24,
    borderRadius: 32,
    borderWidth: 1,
    marginTop: 8,
  },
  forecastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  forecastTitle: {
    fontSize: 10,
    letterSpacing: 2,
  },
  forecastText: {
    fontSize: 15,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  aiCard: {
    width: '100%',
    padding: 40,
    borderRadius: 56,
    borderWidth: 2,
    gap: 24,
  },
  aiCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiBrandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  aiBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-12deg' }],
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  aiLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 3,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  aiInsight: {
    fontSize: 18,
    fontWeight: '500',
    fontStyle: 'italic',
    lineHeight: 28,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  aiExpanded: {
    gap: 16,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  aiDetail: {
    fontSize: 16,
    fontWeight: '500',
    opacity: 0.8,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 56,
    borderTopRightRadius: 56,
    padding: 40,
    paddingTop: 16,
  },
  modalHandle: {
    width: 48,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    marginRight: 16,
  },
  phaseIndicator: {
    width: 8,
    height: 40,
    borderRadius: 4,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'Syne-ExtraBold',
    letterSpacing: -0.5,
  },
  modalClose: {
    padding: 4,
  },
  modalDays: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalBody: {
    maxHeight: height * 0.6,
  },
  modalSection: {
    marginBottom: 40,
    gap: 16,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 3,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  phaseDesc: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '500',
    fontStyle: 'italic',
    lineHeight: 28,
    fontFamily: 'PlusJakartaSans-Medium',
    opacity: 0.9,
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tipText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans-Bold',
    lineHeight: 22,
  },
  dismissBtn: {
    width: '100%',
    paddingVertical: 20,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    marginTop: 16,
  },
  dismissBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalDate: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'Syne-ExtraBold',
  },
  modalSubLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#D4FF44',
    letterSpacing: 3,
    marginTop: 8,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#27272a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
  },
  sectionTitleText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  modalGridItem: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: '#27272a',
    borderWidth: 1,
    borderColor: '#3f3f46',
    alignItems: 'center',
  },
  modalGridText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#a1a1aa',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalTagCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  modalTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#27272a',
    borderWidth: 1,
    borderColor: '#3f3f46',
  },
  modalTagIcon: {
    fontSize: 14,
  },
  modalTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#a1a1aa',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  moodGrid: {
    flexDirection: 'row',
    gap: 16,
    paddingRight: 40,
  },
  moodItem: {
    width: 52,
    height: 52,
    borderRadius: 24,
    backgroundColor: '#27272a',
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodEmoji: {
    fontSize: 28,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 40,
    paddingBottom: 24,
  },
  footerBtnDiscard: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 24,
    backgroundColor: '#27272a',
    borderWidth: 1,
    borderColor: '#3f3f46',
    alignItems: 'center',
  },
  footerBtnDiscardText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  footerBtnConfirm: {
    flex: 2,
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#D4FF44',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  footerBtnConfirmText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
});

export default Dashboard;
