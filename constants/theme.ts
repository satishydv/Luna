
import { Platform } from 'react-native';

const accentColor = '#D4FF44';

export const Colors = {
  light: {
    text: '#09090b',
    background: '#f4f4f5',
    card: '#ffffff',
    cardAlt: '#f1f1f4',
    textMuted: '#71717a',
    border: '#e4e4e7',
    navBg: 'rgba(255, 255, 255, 0.8)',
    accent: accentColor,
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    text: '#fafafa',
    background: '#09090b',
    card: '#1c1c1f',
    cardAlt: '#242427',
    textMuted: '#a1a1aa',
    border: '#27272a',
    navBg: 'rgba(24, 24, 27, 0.8)',
    accent: accentColor,
    tint: '#fff',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#fff',
  },
};

export const Typography = {
  display: {
    regular: 'Syne-Regular',
    bold: 'Syne-Bold',
    extraBold: 'Syne-ExtraBold',
  },
  sans: {
    light: 'PlusJakartaSans-Light',
    regular: 'PlusJakartaSans-Regular',
    medium: 'PlusJakartaSans-Medium',
    semiBold: 'PlusJakartaSans-SemiBold',
    bold: 'PlusJakartaSans-Bold',
    extraBold: 'PlusJakartaSans-ExtraBold',
  }
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
