
import React from 'react';
import { 
  View, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Colors } from '../constants/theme';
import { useColorScheme } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width } = Dimensions.get('window');

const BottomNav = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  const iconMap: Record<string, { outline: any, solid: any }> = {
    index: { outline: 'home-outline', solid: 'home' },
    calendar: { outline: 'calendar-outline', solid: 'calendar' },
    'ai-chat': { outline: 'chatbubble-outline', solid: 'chatbubble' },
    settings: { outline: 'settings-outline', solid: 'settings' },
  };

  const NavContainer = BlurView;

  return (
    <View style={styles.outerContainer}>
      <NavContainer 
        intensity={Platform.OS === 'ios' ? 45 : 90} 
        tint={colorScheme === 'dark' ? 'dark' : 'light'}
        style={[
          styles.nav, 
          { 
            backgroundColor: colorScheme === 'dark' ? 'rgba(28, 28, 31, 0.65)' : 'rgba(255, 255, 255, 0.75)',
            borderColor: colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
          }
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const icons = iconMap[route.name] || { outline: 'help-outline', solid: 'help' };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={[
                styles.item,
                isFocused && { backgroundColor: theme.accent, transform: [{ scale: 1.05 }] }
              ]}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={isFocused ? icons.solid : icons.outline} 
                size={24} 
                color={isFocused ? '#000' : theme.textMuted} 
              />
            </TouchableOpacity>
          );
        })}
      </NavContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  nav: {
    flexDirection: 'row',
    width: width * 0.92,
    maxWidth: 380,
    borderRadius: 40,
    padding: 8,
    borderWidth: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 30,
  },
});

export default BottomNav;
