
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  ScrollView, 
  Platform,
  StatusBar
} from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import MotionWrapper from '../components/MotionWrapper';
import { UserSettings } from '../types';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const { width, height } = Dimensions.get('window');

interface OnboardingProps {
  onStart: (data: Partial<UserSettings>) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onStart }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    avgCycleLength: 28,
    avgPeriodLength: 5,
    lastPeriodDate: new Date().toISOString().split('T')[0]
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleComplete = () => {
    onStart(data);
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContainer}>
            <View style={{ alignItems: 'center' }}>
              <MotionWrapper type="fade-up" delay={200}>
                <View style={[styles.badge, { backgroundColor: 'rgba(168, 85, 247, 0.1)', borderColor: 'rgba(168, 85, 247, 0.2)' }]}>
                  <Text style={[styles.badgeText, { fontFamily: Typography.sans.semiBold }]}>PRIVACY FIRST INTELLIGENCE</Text>
                </View>
              </MotionWrapper>
              
              <MotionWrapper type="fade-up" delay={400}>
                <Text style={[styles.title, { fontFamily: Typography.display.extraBold }]}>
                  Luna<Text style={{ color: theme.accent, fontFamily: 'Syne-ExtraBold' }}>.</Text>
                </Text>
              </MotionWrapper>
              
              <MotionWrapper type="fade-up" delay={600}>
                <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>
                  Your body has a rhythm. {'\n'}Let's map it with precision.
                </Text>
              </MotionWrapper>
            </View>

            <MotionWrapper type="fade-in" delay={800} style={styles.imageContainer}>
              <View style={[styles.imageBlur, { backgroundColor: theme.accent + '20' }]} />
              <View style={[styles.imageWrapper, { borderColor: 'rgba(255,255,255,0.05)' }]}>
                <Image 
                  source={{ uri: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop" }} 
                  style={styles.image}
                  contentFit="cover"
                />
                <LinearGradientOverlay />
                <View style={styles.imageBottomContent}>
                  <View style={[styles.imageIndicator, { backgroundColor: theme.accent }]} />
                  <Text style={[styles.imageLabel, { fontFamily: Typography.sans.semiBold }]}>BIOLOGICAL CORE</Text>
                </View>
              </View>
            </MotionWrapper>

            <MotionWrapper type="fade-up" delay={1000} style={{ width: '100%', paddingTop: 16 }}>
              <TouchableOpacity 
                onPress={nextStep}
                style={[styles.primaryButton, { backgroundColor: theme.accent }]}
                activeOpacity={0.8}
              >
                <Text style={[styles.primaryButtonText, { fontFamily: Typography.sans.semiBold }]}>Begin Initialization</Text>
              </TouchableOpacity>
            </MotionWrapper>
          </View>
        );
      
      case 1:
        return (
          <View style={styles.stepContainer}>
            <View style={styles.inputGroup}>
              {/* Cycle Length Picker */}
              <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={[styles.cardLabel, { fontFamily: Typography.sans.semiBold }]}>AVG CYCLE DURATION</Text>
                    <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Typography.sans.semiBold }]}>Typical gap between periods</Text>
                  </View>
                  <View style={styles.valueDisplay}>
                    <Text style={[styles.valueText, { color: theme.accent, fontFamily: Typography.display.extraBold }]}>{data.avgCycleLength}</Text>
                    <Text style={[styles.valueUnit, { fontFamily: Typography.sans.semiBold }]}>DAYS</Text>
                  </View>
                </View>
                
                <View style={styles.sliderContainer}>
                  <View style={styles.sliderTrack}>
                    <View style={[styles.sliderFill, { width: `${((data.avgCycleLength - 20) / (45 - 20)) * 100}%`, backgroundColor: theme.accent }]} />
                  </View>
                  <View style={styles.sliderLabels}>
                    <Text style={[styles.sliderLabel, { fontFamily: Typography.sans.semiBold }]}>SHORT (20)</Text>
                    <Text style={[styles.sliderLabel, { fontFamily: Typography.sans.semiBold }]}>LONG (45)</Text>
                  </View>
                  {/* Simple increment/decrement for better usability without a real slider component */}
                  <View style={styles.controls}>
                    <TouchableOpacity onPress={() => setData({...data, avgCycleLength: Math.max(20, data.avgCycleLength - 1)})} style={styles.controlBtn}>
                      <Text style={{color: theme.text, fontFamily: Typography.sans.bold}}>-</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setData({...data, avgCycleLength: Math.min(45, data.avgCycleLength + 1)})} style={styles.controlBtn}>
                      <Text style={{color: theme.text, fontFamily: Typography.sans.bold}}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Period Duration Picker */}
              <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={[styles.cardLabel, { fontFamily: Typography.sans.semiBold }]}>PERIOD LENGTH</Text>
                    <Text style={[styles.cardTitle, { color: theme.text, fontFamily: Typography.sans.semiBold }]}>Active bleeding days</Text>
                  </View>
                  <View style={styles.valueDisplay}>
                    <Text style={[styles.valueText, { color: '#ef4444', fontFamily: Typography.display.extraBold }]}>{data.avgPeriodLength}</Text>
                    <Text style={[styles.valueUnit, { fontFamily: Typography.sans.semiBold }]}>DAYS</Text>
                  </View>
                </View>
                
                <View style={styles.sliderContainer}>
                  <View style={styles.sliderTrack}>
                    <View style={[styles.sliderFill, { width: `${((data.avgPeriodLength - 2) / (10 - 2)) * 100}%`, backgroundColor: '#ef4444' }]} />
                  </View>
                  <View style={styles.sliderLabels}>
                    <Text style={[styles.sliderLabel, { fontFamily: Typography.sans.semiBold }]}>BRIEF (2)</Text>
                    <Text style={[styles.sliderLabel, { fontFamily: Typography.sans.semiBold }]}>EXT (10)</Text>
                  </View>
                  <View style={styles.controls}>
                    <TouchableOpacity onPress={() => setData({...data, avgPeriodLength: Math.max(2, data.avgPeriodLength - 1)})} style={styles.controlBtn}>
                      <Text style={{color: theme.text, fontFamily: Typography.sans.bold}}>-</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setData({...data, avgPeriodLength: Math.min(10, data.avgPeriodLength + 1)})} style={styles.controlBtn}>
                      <Text style={{color: theme.text, fontFamily: Typography.sans.bold}}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={prevStep} style={[styles.secondaryButton, { borderColor: theme.border }]}>
                <Text style={[styles.secondaryButtonText, { color: theme.textMuted, fontFamily: Typography.sans.semiBold }]}>BACK</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={nextStep} style={[styles.continueButton, { backgroundColor: theme.text }]}>
                <Text style={[styles.continueButtonText, { color: theme.background, fontFamily: Typography.sans.semiBold }]}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContainer}>
            <View style={styles.headerContainer}>
              <View style={[styles.headerBar, { backgroundColor: '#7c3aed' }]} />
              <Text style={[styles.pageTitle, { color: theme.text, fontFamily: Typography.display.extraBold }]}>
                Current {'\n'}Standing.
              </Text>
              <Text style={[styles.pageSubtitle, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>When did your most recent cycle begin?</Text>
            </View>

            <View style={[styles.calibrationCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={styles.iconWrapper}>
                <View style={[styles.iconBg, { backgroundColor: 'rgba(124, 58, 237, 0.1)', borderColor: 'rgba(124, 58, 237, 0.2)' }]}>
                  <Text style={{ fontSize: 40 }}>🗓️</Text>
                </View>
                <View style={[styles.iconBadge, { backgroundColor: '#7c3aed', borderColor: theme.cardAlt }]}>
                  <Text style={{ color: 'white', fontSize: 16, fontWeight: '900', fontFamily: 'PlusJakartaSans-ExtraBold' }}>+</Text>
                </View>
              </View>
              
              <View style={{ width: '100%', gap: 16 }}>
                <Text style={[styles.inputLabel, { fontFamily: Typography.sans.semiBold }]}>SELECT DATE</Text>
                <View style={[styles.dateInput, { backgroundColor: theme.background, borderColor: theme.border }]}>
                  <Text style={[styles.dateText, { color: theme.text, fontFamily: Typography.display.bold }]}>{data.lastPeriodDate}</Text>
                </View>
                {/* Note: In a real app, I'd use a DatePicker component here */}
              </View>
              
              <View style={[styles.accuracyBadge, { backgroundColor: 'rgba(124, 58, 237, 0.05)', borderColor: 'rgba(124, 58, 237, 0.1)' }]}>
                <Text style={[styles.accuracyText, { fontFamily: Typography.sans.semiBold }]}>
                  PREDICTED ACCURACY: 94% BASED ON AVERAGES
                </Text>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={prevStep} style={[styles.secondaryButton, { borderColor: theme.border }]}>
                <Text style={[styles.secondaryButtonText, { color: theme.textMuted, fontFamily: Typography.sans.semiBold }]}>BACK</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleComplete} style={[styles.primaryButton, { backgroundColor: theme.accent, flex: 2 }]}>
                <Text style={[styles.primaryButtonText, { fontFamily: Typography.sans.semiBold }]}>Finalize & Sync</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Background Ambience */}
      <View 
        style={[
          styles.ambience, 
          { 
            backgroundColor: step === 0 ? 'rgba(124, 58, 237, 0.1)' : step === 1 ? 'rgba(212, 255, 68, 0.05)' : 'rgba(225, 29, 72, 0.05)',
            transform: [{ translateX: -300 }, { translateY: height * 0.25 }]
          }
        ]} 
      />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.main}>
          <MotionWrapper key={step} type="fade-up" delay={50}>
            {renderStep()}
          </MotionWrapper>
        </View>

        <View style={styles.footer}>
          <View style={styles.progressDots}>
            {[0, 1, 2].map((i) => (
              <View 
                key={i} 
                style={[
                  styles.dot, 
                  i === step 
                    ? { width: 48, backgroundColor: theme.text } 
                    : i < step 
                      ? { width: 8, backgroundColor: theme.accent + '66' } 
                      : { width: 8, backgroundColor: theme.text + '1A' }
                ]} 
              />
            ))}
          </View>
          <Text style={[styles.stepLabel, { color: theme.textMuted, fontFamily: Typography.sans.semiBold }]}>STEP {step + 1} OF 3</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const LinearGradientOverlay = () => (
  <View style={styles.overlay}>
    <View style={{ flex: 1 }} />
    <View style={{ height: '50%', backgroundColor: 'rgba(9, 9, 11, 0.6)' }} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ambience: {
    position: 'absolute',
    width: 600,
    height: 600,
    borderRadius: 300,
    opacity: 0.5,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 32,
  },
  main: {
    flex: 1,
    justifyContent: 'center',
  },
  stepContainer: {
    gap: 40,
  },
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 24,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#a855f7',
    letterSpacing: 4,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  title: {
    fontSize: 64,
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    letterSpacing: -2,
    lineHeight: 72,
    fontFamily: 'Syne-ExtraBold',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 28,
    marginTop: 16,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 320,
    alignSelf: 'center',
    position: 'relative',
  },
  imageBlur: {
    position: 'absolute',
    inset: 0,
    borderRadius: 160,
    transform: [{ scale: 1.2 }],
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    borderRadius: 56,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
    opacity: 0.5,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  imageBottomContent: {
    position: 'absolute',
    bottom: 32,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  imageIndicator: {
    width: 48,
    height: 4,
    borderRadius: 2,
    marginBottom: 16,
    shadowColor: '#D4FF44',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  imageLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 5,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 24,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4FF44',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  primaryButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: 'black',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  inputGroup: {
    gap: 24,
  },
  card: {
    borderRadius: 40,
    padding: 32,
    borderWidth: 1,
    gap: 32,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#71717a',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  valueDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  valueText: {
    fontSize: 48,
    fontWeight: '900',
    fontFamily: 'Syne-ExtraBold',
  },
  valueUnit: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  sliderContainer: {
    gap: 16,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#27272a',
    borderRadius: 2,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 2,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#3f3f46',
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 8,
  },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3f3f46',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 32,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 24,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  continueButton: {
    flex: 2,
    paddingVertical: 24,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  continueButtonText: {
    fontSize: 20,
    fontWeight: '900',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  headerContainer: {
    gap: 16,
  },
  headerBar: {
    width: 48,
    height: 6,
    borderRadius: 3,
  },
  pageTitle: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -2,
    lineHeight: 52,
    fontFamily: 'Syne-ExtraBold',
  },
  pageSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
    fontFamily: 'PlusJakartaSans-Medium',
  },
  calibrationCard: {
    borderRadius: 56,
    padding: 40,
    borderWidth: 1,
    alignItems: 'center',
    gap: 40,
  },
  iconWrapper: {
    position: 'relative',
  },
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#52525b',
    letterSpacing: 3,
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
  dateInput: {
    width: '100%',
    paddingVertical: 24,
    paddingHorizontal: 32,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 24,
    fontWeight: '900',
    fontFamily: 'Syne-Bold',
  },
  accuracyBadge: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    width: '100%',
  },
  accuracyText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#a855f7',
    textAlign: 'center',
    letterSpacing: 1,
    lineHeight: 16,
    fontFamily: 'PlusJakartaSans-Bold',
  },
  footer: {
    marginTop: 48,
    paddingBottom: 24,
    alignItems: 'center',
    gap: 24,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 4,
    fontFamily: 'PlusJakartaSans-ExtraBold',
  },
});

export default Onboarding;

