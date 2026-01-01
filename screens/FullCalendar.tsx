
import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Dimensions, 
  Modal, 
  Pressable,
  ActivityIndicator,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MotionWrapper from '../components/MotionWrapper';
import { generateMonthlyReportInsight } from '../services/geminiService';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const { width, height } = Dimensions.get('window');

interface DayLog {
  flow?: 'light' | 'medium' | 'heavy';
  symptoms: string[];
  mood?: string;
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

const FullCalendar: React.FC = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [logs, setLogs] = useState<Record<number, DayLog>>({});
  const [tempLog, setTempLog] = useState<DayLog>({ symptoms: [] });
  const [isGenerating, setIsGenerating] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [aiInsight, setAiInsight] = useState('');

  useEffect(() => {
    const loadLogs = async () => {
      const saved = await AsyncStorage.getItem('luna_logs');
      if (saved) {
        const parsed = JSON.parse(saved);
        const extractedLogs: Record<number, DayLog> = {};
        Object.entries(parsed).forEach(([key, val]) => {
          const day = parseInt(key.split('-')[2]); 
          if (!isNaN(day)) extractedLogs[day] = val as DayLog;
        });
        setLogs(extractedLogs);
      }
    };
    loadLogs();
  }, []);

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const openLogger = (day: number) => {
    setSelectedDate(day);
    setTempLog(logs[day] || { symptoms: [] });
  };

  const saveLog = async () => {
    if (selectedDate !== null) {
      const updatedLogs = { ...logs, [selectedDate]: tempLog };
      setLogs(updatedLogs);
      
      const saved = await AsyncStorage.getItem('luna_logs');
      const parsed = saved ? JSON.parse(saved) : {};
      const dateKey = `2024-07-${selectedDate.toString().padStart(2, '0')}`;
      parsed[dateKey] = tempLog;
      await AsyncStorage.setItem('luna_logs', JSON.stringify(parsed));
      
      setSelectedDate(null);
    }
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    
    const topSymptoms = symptomTrends.map(([s]) => s);
    const daysLogged = Object.keys(logs).length;
    
    try {
      const insight = await generateMonthlyReportInsight({ avgCycle: 28, topSymptoms, daysLogged });
      setAiInsight(insight);
      setShowReport(true);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleSymptom = (symptom: string) => {
    setTempLog(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom) 
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const symptomTrends = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(logs).forEach(log => {
      log.symptoms.forEach(s => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [logs]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: theme.card }]}>
            <Ionicons name="chevron-back" size={20} color={theme.textMuted} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text, fontFamily: Typography.display.extraBold }]}>CYCLE HISTORY</Text>
        </View>

        <View style={styles.calendarSection}>
          <View style={styles.monthHeader}>
            <TouchableOpacity><Ionicons name="chevron-back" size={20} color={theme.textMuted} /></TouchableOpacity>
            <Text style={[styles.monthLabel, { color: theme.text, fontFamily: Typography.sans.extraBold }]}>JULY 2024</Text>
            <TouchableOpacity><Ionicons name="chevron-forward" size={20} color={theme.textMuted} /></TouchableOpacity>
          </View>
          
          <View style={styles.calendarGrid}>
            {weekDays.map((d, i) => (
              <View key={i} style={styles.weekdayCell}>
                <Text style={[styles.weekdayText, { fontFamily: Typography.sans.extraBold }]}>{d}</Text>
              </View>
            ))}
            {days.map(day => {
              const isPeriod = day >= 16 && day <= 20;
              const isToday = day === new Date().getDate();
              const isOvulation = day === 28;
              const dayLog = logs[day];
              const hasLogs = dayLog && (dayLog.flow || dayLog.symptoms.length > 0 || dayLog.mood);
              
              return (
                <TouchableOpacity 
                  key={day} 
                  onPress={() => openLogger(day)}
                  style={[
                    styles.dayCell,
                    isToday ? { backgroundColor: theme.accent, transform: [{ scale: 1.05 }] } : 
                    isPeriod ? { backgroundColor: '#7c3aed' } : 
                    { backgroundColor: theme.card + '66', borderColor: theme.border + '33' }
                  ]}
                >
                  <Text style={[
                    styles.dayText, 
                    { color: isToday ? '#000' : (isPeriod ? '#fff' : theme.text), fontFamily: Typography.sans.extraBold }
                  ]}>{day}</Text>
                  
                  {hasLogs && dayLog.symptoms.length > 0 && (
                    <View style={styles.symptomDots}>
                      {dayLog.symptoms.slice(0, 3).map((s, idx) => (
                        <Text key={idx} style={styles.symptomIcon}>
                          {SYMPTOM_ICONS[s] || '•'}
                        </Text>
                      ))}
                    </View>
                  )}
                  {isOvulation && <View style={[styles.ovulationDot, { backgroundColor: theme.accent }]} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Trends Card */}
        <View style={[styles.trendsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleGroup}>
              <View style={[styles.cardIndicator, { backgroundColor: theme.accent }]} />
              <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Typography.display.extraBold }]}>Monthly Trends</Text>
            </View>
            <Text style={[styles.cardMeta, { fontFamily: Typography.sans.extraBold }]}>JULY '24</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <Text style={[styles.statLabel, { fontFamily: Typography.sans.extraBold }]}>AVG CYCLE</Text>
              <View style={styles.statMainGroup}>
                <Text 
                  numberOfLines={1} 
                  adjustsFontSizeToFit 
                  style={[styles.statMain, { color: theme.text, fontFamily: Typography.display.extraBold }]}
                >
                  28
                </Text>
                <Text style={[styles.statUnit, { fontFamily: Typography.sans.bold }]}>DAYS</Text>
              </View>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <Text style={[styles.statLabel, { fontFamily: Typography.sans.extraBold }]}>REGULARITY</Text>
              <Text 
                numberOfLines={1} 
                adjustsFontSizeToFit 
                style={[styles.statMain, { color: theme.accent, fontFamily: Typography.display.extraBold }]}
              >
                98%
              </Text>
            </View>
          </View>

          <View style={styles.symptomsTrendSection}>
            <Text style={[styles.trendLabel, { fontFamily: Typography.sans.extraBold }]}>TOP SYMPTOMS</Text>
            <View style={styles.trendsList}>
              {symptomTrends.length > 0 ? symptomTrends.map(([symptom, count]) => (
                <View key={symptom} style={styles.trendItem}>
                  <View style={styles.trendLeft}>
                    <View style={[styles.trendIconBox, { backgroundColor: theme.card }]}>
                      <Text style={{fontSize: 14, fontFamily: 'PlusJakartaSans-Medium'}}>{SYMPTOM_ICONS[symptom] || '✨'}</Text>
                    </View>
                    <Text style={[styles.trendName, { color: theme.text, fontFamily: Typography.sans.bold }]}>{symptom}</Text>
                  </View>
                  <View style={styles.trendRight}>
                    <View style={[styles.trendBarBg, { backgroundColor: theme.card }]}>
                      <View 
                        style={[
                          styles.trendBarFill, 
                          { 
                            width: `${(count / 31) * 100}%`,
                            backgroundColor: '#7c3aed' 
                          }
                        ]} 
                      />
                    </View>
                    <Text style={[styles.trendCount, { fontFamily: Typography.sans.extraBold }]}>{count}x</Text>
                  </View>
                </View>
              )) : (
                <Text style={[styles.emptyText, { fontFamily: Typography.sans.medium, fontStyle: 'italic', color: theme.textMuted }]}>No symptoms logged this month.</Text>
              )}
            </View>
          </View>
        </View>

        <TouchableOpacity 
          onPress={handleGenerateReport}
          disabled={isGenerating}
          style={[styles.generateBtn, { backgroundColor: theme.accent }, isGenerating && { opacity: 0.8 }]}
        >
          {isGenerating ? (
            <ActivityIndicator color="black" />
          ) : (
            <Text style={[styles.generateBtnText, { fontFamily: Typography.sans.extraBold }]}>Generate Health Report</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Report Modal */}
      <Modal visible={showReport} transparent animationType="fade">
        <View style={[styles.reportModal, { backgroundColor: theme.background }]}>
          <TouchableOpacity 
            onPress={() => setShowReport(false)}
            style={styles.closeReportBtn}
          >
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>

          <ScrollView contentContainerStyle={styles.reportContent}>
            <View style={styles.reportHeader}>
              <View style={[styles.reportAiBadge, { backgroundColor: theme.accent }]}>
                <Text style={[styles.reportAiText, { fontFamily: Typography.sans.extraBold }]}>AI</Text>
              </View>
              <View>
                <Text style={[styles.reportTitle, { fontFamily: Typography.display.extraBold }]}>Luna Report</Text>
                <Text style={[styles.reportSub, { fontFamily: Typography.sans.extraBold }]}>BIOMETRIC SUMMARY • JULY 2024</Text>
              </View>
            </View>

            <View style={[styles.reportInsightCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={[styles.insightGlow, { backgroundColor: '#7c3aed1A' }]} />
              <Text style={[styles.insightLabel, { fontFamily: Typography.sans.extraBold }]}>LUNA HEALTH ANALYSIS</Text>
              <Text style={[styles.insightText, { color: theme.text, fontFamily: Typography.sans.medium }]}>"{aiInsight}"</Text>
            </View>

            <View style={styles.reportStatsGrid}>
              <View style={[styles.reportStatBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <Text style={[styles.reportStatLabel, { fontFamily: Typography.sans.extraBold }]}>STABILITY INDEX</Text>
                <Text style={[styles.reportStatValue, { color: theme.accent, fontFamily: Typography.display.extraBold }]}>A+</Text>
              </View>
              <View style={[styles.reportStatBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <Text style={[styles.reportStatLabel, { fontFamily: Typography.sans.extraBold }]}>CYCLE REGULARITY</Text>
                <Text style={[styles.reportStatValue, { color: '#fff', fontFamily: Typography.display.extraBold }]}>94%</Text>
              </View>
            </View>

            <View style={[styles.reportInsightCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <Text style={[styles.insightLabel, { fontFamily: Typography.sans.extraBold }]}>SYMPTOM INTENSITY MAP</Text>
              <View style={styles.intensityList}>
                {symptomTrends.map(([symptom, count]) => (
                  <View key={symptom} style={styles.intensityItem}>
                    <View style={styles.intensityTop}>
                      <Text style={[styles.intensityName, { fontFamily: Typography.sans.bold }]}>{SYMPTOM_ICONS[symptom]} {symptom}</Text>
                      <Text style={[styles.intensityPercent, { fontFamily: Typography.sans.extraBold }]}>{Math.round((count/31)*100)}% Severity</Text>
                    </View>
                    <View style={styles.intensityBarBg}>
                      <View style={[styles.intensityBarFill, { width: `${(count/31)*100}%` }]} />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.downloadBtn}>
              <Ionicons name="download-outline" size={20} color="#000" />
              <Text style={[styles.downloadBtnText, { fontFamily: Typography.sans.extraBold }]}>Download Full PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowReport(false)} style={[styles.closeModalBtn, { borderColor: theme.border }]}>
              <Text style={[styles.closeModalBtnText, { fontFamily: Typography.sans.extraBold }]}>CLOSE REPORT</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Logger Modal */}
      <Modal visible={selectedDate !== null} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedDate(null)}>
          <View style={[styles.modalContent, { backgroundColor: '#1c1c1f' }]}>
            <View style={styles.modalHandle} />
            
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalDate, { fontFamily: Typography.display.extraBold }]}>July {selectedDate}</Text>
                <Text style={[styles.modalSubLabel, { fontFamily: Typography.sans.extraBold }]}>UPDATE DAILY VITALS</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedDate(null)} style={styles.modalCloseBtn}>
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
                      onPress={() => setTempLog(prev => ({ ...prev, flow: prev.flow === f ? undefined : f }))}
                      style={[styles.modalGridItem, tempLog.flow === f && { backgroundColor: '#f43f5e', borderColor: '#f43f5e' }]}
                    >
                      <Text style={[styles.modalGridText, { fontFamily: Typography.sans.extraBold }, tempLog.flow === f && { color: '#fff' }]}>{f.toUpperCase()}</Text>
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
                      style={[styles.modalTag, tempLog.symptoms.includes(s) && { backgroundColor: '#7c3aed', borderColor: '#7c3aed' }]}
                    >
                      <Text style={styles.modalTagIcon}>{SYMPTOM_ICONS[s]}</Text>
                      <Text style={[styles.modalTagText, { fontFamily: Typography.sans.extraBold }, tempLog.symptoms.includes(s) && { color: '#fff' }]}>{s.toUpperCase()}</Text>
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
                      onPress={() => setTempLog(prev => ({ ...prev, mood: prev.mood === m ? undefined : m }))}
                      style={[styles.moodItem, tempLog.mood === m && { backgroundColor: '#27272a', borderColor: theme.accent }]}
                    >
                      <Text style={[styles.moodEmoji, tempLog.mood !== m && { opacity: 0.5 }]}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity onPress={() => setSelectedDate(null)} style={styles.footerBtnDiscard}>
                <Text style={[styles.footerBtnDiscardText, { fontFamily: Typography.sans.extraBold }]}>DISCARD</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveLog} style={[styles.footerBtnConfirm, { backgroundColor: theme.accent }]}>
                <Text style={[styles.footerBtnConfirmText, { fontFamily: Typography.sans.extraBold }]}>CONFIRM LOGS</Text>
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
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 32,
    marginTop: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -1,
    fontFamily: 'Syne-ExtraBold',
  },
  calendarSection: {
    gap: 24,
    marginBottom: 32,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  weekdayCell: {
    width: (width - 48 - 48) / 7,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  dayCell: {
    width: (width - 48 - 48) / 7,
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  symptomDots: {
    position: 'absolute',
    bottom: 6,
    flexDirection: 'row',
    gap: 2,
  },
  symptomIcon: {
    fontSize: 8,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  ovulationDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  trendsCard: {
    borderRadius: 48,
    borderWidth: 1,
    padding: 20,
    gap: 20,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cardGlow: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  cardIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.5,
    fontFamily: 'Syne-ExtraBold',
  },
  cardMeta: {
    fontSize: 8,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    minHeight: 90,
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 1,
    marginBottom: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  statMainGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'nowrap',
  },
  statMain: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -2,
    fontFamily: 'Syne-ExtraBold',
  },
  statUnit: {
    fontSize: 9,
    fontWeight: '900',
    color: '#3f3f46',
    marginLeft: 2,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  symptomsTrendSection: {
    gap: 12,
  },
  trendLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    letterSpacing: 3,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 8,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  trendsList: {
    gap: 16,
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  trendIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendName: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  trendRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trendBarBg: {
    width: 32,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  trendBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  trendCount: {
    fontSize: 11,
    fontWeight: '900',
    color: '#71717a',
    minWidth: 24,
    textAlign: 'right',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  emptyText: {
    fontSize: 12,
    color: '#3f3f46',
    fontStyle: 'italic',
    fontFamily: 'PlusJakartaSans-Medium',
  },
  generateBtn: {
    width: '100%',
    paddingVertical: 20,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    shadowColor: '#D4FF44',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  generateBtnText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#000',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  reportModal: {
    flex: 1,
  },
  closeReportBtn: {
    position: 'absolute',
    top: 48,
    right: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  reportContent: {
    padding: 32,
    paddingTop: 80,
    gap: 32,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reportAiBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportAiText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#000',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  reportTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -1,
    textTransform: 'uppercase',
    fontFamily: 'Syne-ExtraBold',
  },
  reportSub: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  reportInsightCard: {
    padding: 32,
    borderRadius: 48,
    borderWidth: 1,
    overflow: 'hidden',
  },
  insightGlow: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  insightLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#a855f7',
    letterSpacing: 4,
    marginBottom: 16,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  insightText: {
    fontSize: 20,
    fontWeight: '500',
    fontStyle: 'italic',
    lineHeight: 32,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  reportStatsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  reportStatBox: {
    flex: 1,
    padding: 24,
    borderRadius: 40,
    borderWidth: 1,
    gap: 8,
  },
  reportStatLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  reportStatValue: {
    fontSize: 32,
    fontWeight: '900',
    fontFamily: 'Syne-ExtraBold',
  },
  intensityList: {
    gap: 16,
    marginTop: 24,
  },
  intensityItem: {
    gap: 8,
  },
  intensityTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  intensityName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  intensityPercent: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  intensityBarBg: {
    height: 8,
    backgroundColor: '#1c1c1f',
    borderRadius: 4,
    overflow: 'hidden',
  },
  intensityBarFill: {
    height: '100%',
    backgroundColor: '#7c3aed',
    borderRadius: 4,
  },
  downloadBtn: {
    width: '100%',
    paddingVertical: 24,
    backgroundColor: '#fff',
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  downloadBtnText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  closeModalBtn: {
    width: '100%',
    paddingVertical: 20,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 40,
  },
  closeModalBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    padding: 32,
    paddingBottom: 48,
  },
  modalHandle: {
    width: 48,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 40,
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
  modalBody: {
    maxHeight: height * 0.6,
  },
  modalSection: {
    marginBottom: 40,
    gap: 16,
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

export default FullCalendar;

