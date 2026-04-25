import { Platform } from 'react-native';

const tintColorLight = '#1C1C1E';

export const Colors = {
  light: {
    text: '#1C1C1E',
    background: '#F8F7F4',
    card: 'rgba(255, 255, 255, 0.55)',
    border: 'rgba(255, 255, 255, 0.82)',
    tint: '#00674F',
    icon: '#8E8E93',
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#00674F',
    muted: '#8E8E93',
    highlight: '#00674F',
    accent: '#00674F',
    track: '#E8E8ED',
    chart: '#D4D4D8',
    shadow: 'rgba(0, 0, 0, 0.04)',
    hairline: 'rgba(0, 0, 0, 0.08)',
    amber: '#C19B76',
    other: '#A5A5A5',
    lavender: '#F1F0E8',
    mintBlob: '#E9F5EF',
    peachBlob: '#F5E9E9',
    sand: '#E7E5E0',
    forest: '#004D3B',
  },
  dark: {
    text: '#1C1C1E',
    background: '#F8F7F4',
    card: 'rgba(255, 255, 255, 0.55)',
    border: 'rgba(255, 255, 255, 0.82)',
    tint: '#00674F',
    icon: '#8E8E93',
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#00674F',
    muted: '#8E8E93',
    highlight: '#00674F',
    accent: '#00674F',
    track: '#E8E8ED',
    chart: '#D4D4D8',
    shadow: 'rgba(0, 0, 0, 0.04)',
    hairline: 'rgba(0, 0, 0, 0.08)',
    amber: '#D4A373',
    other: '#A5A5A5',
    lavender: '#F1F0E8',
    mintBlob: '#E9F5EF',
    peachBlob: '#F5E9E9',
    sand: '#E7E5E0',
    forest: '#004D3B',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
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
