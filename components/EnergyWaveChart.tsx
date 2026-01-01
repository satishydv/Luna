
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Colors, Typography } from '../constants/theme';
import { useColorScheme } from 'react-native';

const { width } = Dimensions.get('window');

interface EnergyWaveChartProps {
  currentDay: number;
  cycleLength: number;
}

const EnergyWaveChart: React.FC<EnergyWaveChartProps> = ({ currentDay, cycleLength }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  // Generate paths for hormones based on day
  const getHormoneLevel = (day: number, type: 'estrogen' | 'progesterone' | 'testosterone') => {
    const x = day / cycleLength;
    if (type === 'estrogen') {
      // Estrogen peaks just before ovulation (around day 14) and has a smaller second peak
      return Math.sin(x * Math.PI * 2 - Math.PI / 2) * 40 + 50 + Math.sin(x * Math.PI * 4) * 10;
    } else if (type === 'progesterone') {
      // Progesterone peaks in the luteal phase (after day 14)
      return x < 0.5 ? 10 : Math.sin((x - 0.5) * Math.PI * 2) * 60 + 10;
    } else {
      // Testosterone peaks around ovulation
      return Math.exp(-Math.pow(x - 0.48, 2) / 0.01) * 50 + 20;
    }
  };

  const createPath = (type: 'estrogen' | 'progesterone' | 'testosterone') => {
    let path = `M 0 100`;
    for (let i = 0; i <= 30; i++) {
      const day = (i / 30) * cycleLength;
      const x = (i / 30) * (width - 80);
      const y = 100 - getHormoneLevel(day, type);
      path += ` L ${x} ${y}`;
    }
    path += ` L ${width - 80} 100 Z`;
    return path;
  };

  const currentX = (currentDay / cycleLength) * (width - 80);

  return (
    <View style={[styles.container, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text, fontFamily: Typography.sans.extraBold }]}>HORMONAL ENERGY</Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#D4FF44' }]} />
            <Text style={[styles.legendText, { fontFamily: Typography.sans.bold }]}>EST</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#7c3aed' }]} />
            <Text style={[styles.legendText, { fontFamily: Typography.sans.bold }]}>PRO</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartWrapper}>
        <Svg width={width - 80} height={100} viewBox={`0 0 ${width - 80} 100`}>
          <Defs>
            <LinearGradient id="gradEst" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#D4FF44" stopOpacity="0.3" />
              <Stop offset="1" stopColor="#D4FF44" stopOpacity="0" />
            </LinearGradient>
            <LinearGradient id="gradPro" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#7c3aed" stopOpacity="0.3" />
              <Stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          
          <Path d={createPath('progesterone')} fill="url(#gradPro)" stroke="#7c3aed" strokeWidth="2" />
          <Path d={createPath('estrogen')} fill="url(#gradEst)" stroke="#D4FF44" strokeWidth="2" />
          
          {/* Timeline markers */}
          <Path d={`M ${currentX} 0 L ${currentX} 100`} stroke={theme.text} strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
        </Svg>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textMuted, fontFamily: Typography.sans.medium }]}>
          Day {currentDay}: {currentDay <= 14 ? 'Estrogen rising' : 'Progesterone dominant'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 32,
    borderWidth: 1,
    marginVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 10,
    letterSpacing: 2,
  },
  legend: {
    flexDirection: 'row',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 8,
    opacity: 0.7,
  },
  chartWrapper: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 12,
  },
  footerText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

export default EnergyWaveChart;

