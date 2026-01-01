
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Platform,
  Alert,
  Dimensions,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import MotionWrapper from '../components/MotionWrapper';
import { UserSettings } from '../types';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const { width } = Dimensions.get('window');

interface SettingsProps {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);
  const [showPartnerModal, setShowPartnerModal] = useState(false);

  const handleSave = () => {
    onSave(localSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const toggleTheme = () => {
    setLocalSettings(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  };

  const toggleNotification = (key: keyof UserSettings['notifications']) => {
    setLocalSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
  };

  const handleExportData = async () => {
    try {
      const csvRows = [
        ['Luna Cycle Data Export', new Date().toISOString()],
        [],
        ['Setting', 'Value'],
        ['Average Cycle Length', `${localSettings.avgCycleLength} days`],
        ['Average Period Length', `${localSettings.avgPeriodLength} days`],
        ['Theme Preference', localSettings.theme],
        ['Period Notifications', localSettings.notifications.period ? 'Enabled' : 'Disabled'],
        ['Fertile Window Notifications', localSettings.notifications.fertileWindow ? 'Enabled' : 'Disabled'],
      ];

      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      const fileUri = FileSystem.documentDirectory + `luna_cycle_data_${new Date().toISOString().split('T')[0]}.csv`;
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: FileSystem.EncodingType.UTF8 });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert("Error", "Sharing is not available on this device");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to export data");
    }
  };

  const CustomToggle = ({ value, onToggle, activeColor = theme.accent }: { value: boolean, onToggle: () => void, activeColor?: string }) => (
    <TouchableOpacity 
      onPress={onToggle}
      activeOpacity={0.8}
      style={[
        styles.toggleTrack, 
        { backgroundColor: theme.cardAlt, borderColor: theme.border },
        value && { borderColor: activeColor + '44' }
      ]}
    >
      <View style={[
        styles.toggleThumb, 
        value 
          ? { transform: [{ translateX: 24 }], backgroundColor: activeColor } 
          : { transform: [{ translateX: 0 }], backgroundColor: '#52525b' }
      ]} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text, fontFamily: Typography.display.extraBold }]}>SETTINGS</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>Personalize your cycle predictions</Text>
        </View>

        <View style={styles.sections}>
          {/* Appearance */}
          <MotionWrapper type="fade-up" delay={50}>
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.sectionHeader}>
                <View style={[styles.indicator, { backgroundColor: theme.accent }]} />
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>APPEARANCE</Text>
              </View>
              
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: theme.text, fontFamily: Typography.sans.bold }]}>Theme Mode</Text>
                <TouchableOpacity 
                  onPress={toggleTheme}
                  activeOpacity={0.8}
                  style={[styles.themeToggle, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}
                >
                  <View style={[
                    styles.themeThumb, 
                    localSettings.theme === 'dark' 
                      ? { transform: [{ translateX: 28 }], backgroundColor: '#4f46e5' } 
                      : { transform: [{ translateX: 0 }], backgroundColor: '#fb923c' }
                  ]}>
                    <Ionicons 
                      name={localSettings.theme === 'dark' ? "moon" : "sunny"} 
                      size={14} 
                      color="#fff" 
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </MotionWrapper>

          {/* Notifications */}
          <MotionWrapper type="fade-up" delay={100}>
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.sectionHeader}>
                <View style={[styles.indicator, { backgroundColor: '#3b82f6' }]} />
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>NOTIFICATIONS</Text>
              </View>
              
              <View style={styles.row}>
                <View>
                  <Text style={[styles.rowLabel, { color: theme.text, fontFamily: Typography.sans.bold }]}>Period Reminders</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>Logging reminders</Text>
                </View>
                <CustomToggle 
                  value={localSettings.notifications.period} 
                  onToggle={() => toggleNotification('period')} 
                  activeColor="#3b82f6"
                />
              </View>

              <View style={styles.row}>
                <View>
                  <Text style={[styles.rowLabel, { color: theme.text, fontFamily: Typography.sans.bold }]}>Fertility Window</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>Ovulation alerts</Text>
                </View>
                <CustomToggle 
                  value={localSettings.notifications.fertileWindow} 
                  onToggle={() => toggleNotification('fertileWindow')} 
                  activeColor="#a855f7"
                />
              </View>
            </View>
          </MotionWrapper>

          {/* Partner Sync */}
          <MotionWrapper type="fade-up" delay={180}>
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.sectionHeader}>
                <View style={[styles.indicator, { backgroundColor: theme.accent }]} />
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>PARTNER SYNC</Text>
              </View>
              
              <View style={styles.partnerInfo}>
                <Text style={[styles.partnerDesc, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>
                  Share a secure, privacy-focused dashboard with your partner.
                </Text>
                <TouchableOpacity 
                  onPress={() => setShowPartnerModal(true)}
                  style={[styles.partnerBtn, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}
                >
                  <Ionicons name="link-outline" size={20} color={theme.accent} />
                  <Text style={[styles.partnerBtnText, { color: theme.text, fontFamily: Typography.sans.bold }]}>Generate Luna Link</Text>
                </TouchableOpacity>
              </View>
            </View>
          </MotionWrapper>

          {/* Cycle Parameters */}
          <MotionWrapper type="fade-up" delay={150}>
            <View style={styles.paramSection}>
              <Text style={[styles.paramTitle, { fontFamily: Typography.sans.extraBold }]}>CYCLE PARAMETERS</Text>
              
              <View style={[styles.paramCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardLabel, { fontFamily: Typography.sans.semiBold }]}>AVG CYCLE DURATION</Text>
                    <View style={styles.titleWithValue}>
                      <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Typography.sans.bold, flexShrink: 1 }]}>Typical gap between periods</Text>
                      <Text style={[styles.valueLarge, { color: theme.accent, fontFamily: Typography.display.extraBold }]}>{localSettings.avgCycleLength}</Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.sliderVisual}>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${((localSettings.avgCycleLength-20)/25)*100}%`, backgroundColor: theme.accent }]} />
                    <View style={[styles.thumb, { left: `${((localSettings.avgCycleLength-20)/25)*100}%`, backgroundColor: theme.accent, borderColor: theme.cardAlt }]} />
                  </View>
                  <View style={styles.trackLabels}>
                    <Text style={[styles.trackLabel, { fontFamily: Typography.sans.semiBold }]}>SHORT (20)</Text>
                    <Text style={[styles.trackLabel, { fontFamily: Typography.sans.semiBold }]}>LONG (45)</Text>
                  </View>
                  <View style={styles.controls}>
                    <TouchableOpacity 
                      onPress={() => setLocalSettings({...localSettings, avgCycleLength: Math.max(20, localSettings.avgCycleLength - 1)})} 
                      style={[styles.controlBtn, {borderColor: theme.border, backgroundColor: theme.card}]}
                    >
                      <Ionicons name="remove" size={20} color={theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setLocalSettings({...localSettings, avgCycleLength: Math.min(45, localSettings.avgCycleLength + 1)})} 
                      style={[styles.controlBtn, {borderColor: theme.border, backgroundColor: theme.card}]}
                    >
                      <Ionicons name="add" size={20} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={[styles.paramCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardLabel, { fontFamily: Typography.sans.semiBold }]}>PERIOD LENGTH</Text>
                    <View style={styles.titleWithValue}>
                      <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Typography.sans.bold, flexShrink: 1 }]}>Active bleeding days</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                        <Text style={[styles.valueLarge, { color: '#f43f5e', fontFamily: Typography.display.extraBold }]}>{localSettings.avgPeriodLength}</Text>
                        <Text style={[styles.unitInline, { fontFamily: Typography.sans.semiBold, color: theme.textMuted }]}>DAYS</Text>
                      </View>
                    </View>
                  </View>
                </View>
                
                <View style={styles.sliderVisual}>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${((localSettings.avgPeriodLength-2)/8)*100}%`, backgroundColor: '#f43f5e' }]} />
                    <View style={[styles.thumb, { left: `${((localSettings.avgPeriodLength-2)/8)*100}%`, backgroundColor: '#f43f5e', borderColor: theme.cardAlt }]} />
                  </View>
                  <View style={styles.trackLabels}>
                    <Text style={[styles.trackLabel, { fontFamily: Typography.sans.semiBold }]}>BRIEF (2)</Text>
                    <Text style={[styles.trackLabel, { fontFamily: Typography.sans.semiBold }]}>EXT (10)</Text>
                  </View>
                  <View style={styles.controls}>
                    <TouchableOpacity 
                      onPress={() => setLocalSettings({...localSettings, avgPeriodLength: Math.max(2, localSettings.avgPeriodLength - 1)})} 
                      style={[styles.controlBtn, {borderColor: theme.border, backgroundColor: theme.card}]}
                    >
                      <Ionicons name="remove" size={20} color={theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => setLocalSettings({...localSettings, avgPeriodLength: Math.min(10, localSettings.avgPeriodLength + 1)})} 
                      style={[styles.controlBtn, {borderColor: theme.border, backgroundColor: theme.card}]}
                    >
                      <Ionicons name="add" size={20} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </MotionWrapper>

          {/* Account & Privacy */}
          <MotionWrapper type="fade-up" delay={200}>
            <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.sectionHeader}>
                <View style={[styles.indicator, { backgroundColor: theme.textMuted }]} />
                <Text style={[styles.sectionLabel, { fontFamily: Typography.sans.extraBold }]}>ACCOUNT & PRIVACY</Text>
              </View>
              
              <View style={styles.actionList}>
                <TouchableOpacity onPress={handleExportData} style={[styles.actionRow, { borderBottomColor: theme.border }]}>
                  <Text style={[styles.actionText, { color: theme.text, fontFamily: Typography.sans.bold }]}>Export Data</Text>
                  <View style={styles.actionRight}>
                    <Text style={[styles.formatBadge, { fontFamily: Typography.sans.extraBold }]}>CSV</Text>
                    <Ionicons name="download-outline" size={20} color={theme.textMuted} />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionRow, { borderBottomColor: theme.border }]}>
                  <Text style={[styles.actionText, { color: theme.text, fontFamily: Typography.sans.bold }]}>Privacy Policy</Text>
                  <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionRow}>
                  <Text style={[styles.actionText, { color: '#f87171', fontFamily: Typography.sans.bold }]}>Delete All Records</Text>
                </TouchableOpacity>
              </View>
            </View>
          </MotionWrapper>
        </View>

        <View style={{ height: 200 }} />
      </ScrollView>

      {/* Floating Save Button */}
      <View style={styles.saveWrapper}>
        <TouchableOpacity 
          onPress={handleSave}
          activeOpacity={0.9}
          style={[
            styles.saveBtn, 
            isSaved ? { backgroundColor: '#22c55e' } : { backgroundColor: theme.accent }
          ]}
        >
          {isSaved ? (
            <View style={styles.savedRow}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={[styles.saveText, { color: '#fff', fontFamily: Typography.sans.extraBold }]}>CHANGES SAVED</Text>
            </View>
          ) : (
            <Text style={[styles.saveText, { color: '#000', fontFamily: Typography.sans.extraBold }]}>UPDATE SETTINGS</Text>
          )}
        </TouchableOpacity>
      </View>
      {/* Partner Modal */}
      <Modal visible={showPartnerModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.partnerModal, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.partnerBadge, { backgroundColor: theme.accent }]}>
              <Ionicons name="heart" size={24} color="#000" />
            </View>
            <Text style={[styles.modalTitle, { color: theme.text, fontFamily: Typography.display.extraBold }]}>Partner Sync</Text>
            <Text style={[styles.modalDesc, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>
              Your partner will only see your phase and support suggestions. Private logs are never shared.
            </Text>
            
            <View style={[styles.linkBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
              <Text style={[styles.linkText, { color: theme.text, fontFamily: Typography.sans.bold }]}>luna.app/sync/x7k2-9p1q</Text>
              <TouchableOpacity style={styles.copyBtn}>
                <Ionicons name="copy-outline" size={20} color={theme.accent} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              onPress={() => setShowPartnerModal(false)}
              style={[styles.closeBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.closeBtnText, { fontFamily: Typography.sans.extraBold }]}>DONE</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    marginBottom: 32,
    marginTop: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
    fontFamily: 'Syne-ExtraBold',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  sections: {
    gap: 24,
  },
  sectionCard: {
    padding: 24,
    borderRadius: 40,
    borderWidth: 1,
    gap: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  indicator: {
    width: 6,
    height: 16,
    borderRadius: 3,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  rowSub: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    marginTop: 2,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  partnerInfo: {
    gap: 16,
  },
  partnerDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  partnerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  partnerBtnText: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 32,
  },
  partnerModal: {
    padding: 32,
    borderRadius: 48,
    borderWidth: 1,
    alignItems: 'center',
    gap: 20,
  },
  partnerBadge: {
    width: 64,
    height: 64,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 28,
    textAlign: 'center',
  },
  modalDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  linkBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  linkText: {
    fontSize: 13,
    opacity: 0.8,
  },
  copyBtn: {
    padding: 4,
  },
  closeBtn: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  closeBtnText: {
    fontSize: 14,
    color: '#000',
    letterSpacing: 1,
  },
  themeToggle: {
    width: 64,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    padding: 4,
  },
  themeThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTrack: {
    width: 56,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  paramSection: {
    gap: 20,
  },
  paramTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    letterSpacing: 4,
    paddingHorizontal: 16,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  paramCard: {
    borderRadius: 40,
    padding: 24,
    borderWidth: 1,
    gap: 24,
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  titleWithValue: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  valueLarge: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: -4,
    marginLeft: 8,
    fontFamily: 'Syne-ExtraBold',
  },
  unitInline: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginLeft: 4,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  sliderVisual: {
    gap: 16,
  },
  track: {
    height: 8,
    backgroundColor: '#27272a',
    borderRadius: 4,
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  thumb: {
    position: 'absolute',
    top: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    marginLeft: -10,
  },
  trackLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trackLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#3f3f46',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 4,
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionList: {
    gap: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  actionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  formatBadge: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    backgroundColor: 'rgba(82, 82, 91, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  saveWrapper: {
    position: 'absolute',
    bottom: 120, // Increased to clear the floating bottom nav
    left: 24,
    right: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#D4FF44',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 24,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  saveBtn: {
    width: '100%',
    paddingVertical: 24,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});

export default Settings;
