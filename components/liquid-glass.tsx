import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle, View } from 'react-native';

import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type GlassModule = typeof import('expo-glass-effect');

let cachedGlassModule: GlassModule | null | undefined;

function getGlassModule() {
  if (Platform.OS !== 'ios') {
    return null;
  }

  if (cachedGlassModule !== undefined) {
    return cachedGlassModule;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- iOS-only lazy load avoids Android boot touching this experimental module.
    cachedGlassModule = require('expo-glass-effect') as GlassModule;
  } catch {
    cachedGlassModule = null;
  }

  return cachedGlassModule;
}

function canUseNativeGlass(glassModule: GlassModule | null) {
  if (!glassModule) {
    return false;
  }

  try {
    return glassModule.isLiquidGlassAvailable() && glassModule.isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

export function LiquidGlassPanel({
  children,
  style,
  tintColor,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  tintColor?: string;
}) {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const glassModule = getGlassModule();
  const nativeGlass = canUseNativeGlass(glassModule);

  if (nativeGlass && glassModule) {
    const GlassView = glassModule.GlassView;

    return (
      <GlassView
        colorScheme={colorScheme}
        glassEffectStyle={{ style: 'regular', animate: true, animationDuration: 0.35 }}
        isInteractive
        tintColor={tintColor}
        style={[styles.panel, styles.nativePanel, style]}>
        <View pointerEvents="none" style={styles.edgeGlow} />
        <View pointerEvents="none" style={styles.edgeShadow} />
        <View style={styles.content}>{children}</View>
      </GlassView>
    );
  }

  return (
    <View
      style={[
        styles.panel,
        styles.fallbackPanel,
        {
          backgroundColor: tintColor ?? palette.card,
          borderColor: palette.border,
          shadowColor: palette.shadow,
        },
        style,
      ]}>
      {Platform.OS === 'android' ? (
        <BlurView
          tint="light"
          intensity={45}
          experimentalBlurMethod="dimezisBlurView"
          style={styles.blurLayer}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[
          styles.refractionWash,
          { backgroundColor: tintColor ?? 'rgba(255,255,255,0.34)' },
        ]}
      />
      <View pointerEvents="none" style={styles.lensBlobPrimary} />
      <View pointerEvents="none" style={styles.lensBlobSecondary} />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0)']}
        end={{ x: 1, y: 0.5 }}
        start={{ x: 0, y: 0.5 }}
        style={styles.shimmerArc}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0)']}
        end={{ x: 0.95, y: 1 }}
        start={{ x: 0.05, y: 0 }}
        style={styles.specularSweep}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0)']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.topEdgeLine}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0)']}
        end={{ x: 0.2, y: 1 }}
        start={{ x: 1, y: 0 }}
        style={styles.sideEdgeGlow}
      />
      <View pointerEvents="none" style={styles.edgeGlow} />
      <View pointerEvents="none" style={styles.edgeShadow} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

export function LiquidGlassGroup({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const glassModule = getGlassModule();

  if (canUseNativeGlass(glassModule) && glassModule) {
    const GlassContainer = glassModule.GlassContainer;

    return (
      <GlassContainer spacing={12} style={style}>
        {children}
      </GlassContainer>
    );
  }

  return <View style={style}>{children}</View>;
}

export function LiquidGlassButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [style, pressed && styles.pressed]}>
      <LiquidGlassPanel style={styles.button}>
        <Text style={[styles.buttonText, { color: palette.text }]}>{label}</Text>
      </LiquidGlassPanel>
    </Pressable>
  );
}

export function LiquidPill({ label }: { label: string }) {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];

  return (
    <LiquidGlassPanel style={styles.pill}>
      <Text style={[styles.pillText, { color: palette.text }]}>{label}</Text>
    </LiquidGlassPanel>
  );
}

export function LiquidBackdrop() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, styles.backdrop]}>
      <View style={[styles.topGlow, { backgroundColor: palette.highlight }]} />
      <View style={[styles.midGlow, { backgroundColor: palette.accent }]} />
      <View style={[styles.bottomGlow, { backgroundColor: colorScheme === 'light' ? '#FFFFFF' : '#13294B' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: 28,
    padding: 18,
  },
  nativePanel: {
    overflow: 'hidden',
  },
  fallbackPanel: {
    borderWidth: 1,
    overflow: 'hidden',
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  blurLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  refractionWash: {
    ...StyleSheet.absoluteFillObject,
  },
  lensBlobPrimary: {
    position: 'absolute',
    width: '78%',
    height: '58%',
    right: -18,
    top: -10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.42)',
    transform: [{ rotate: '-7deg' }],
  },
  lensBlobSecondary: {
    position: 'absolute',
    width: '58%',
    height: '44%',
    left: -20,
    bottom: -12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.28)',
    transform: [{ rotate: '11deg' }],
  },
  shimmerArc: {
    position: 'absolute',
    width: '84%',
    height: 26,
    left: '8%',
    top: 6,
    borderRadius: 999,
    opacity: 0.7,
  },
  specularSweep: {
    position: 'absolute',
    width: '70%',
    height: '82%',
    right: -10,
    top: -8,
    borderRadius: 999,
    opacity: 0.58,
    transform: [{ rotate: '14deg' }],
  },
  topEdgeLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 8,
    height: 18,
    borderRadius: 999,
    opacity: 0.8,
  },
  sideEdgeGlow: {
    position: 'absolute',
    top: 8,
    bottom: 8,
    right: 6,
    width: 42,
    borderRadius: 999,
    opacity: 0.56,
  },
  button: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '800',
    fontFamily: Fonts.sans,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  backdrop: {
    overflow: 'hidden',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
  edgeGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.36,
    shadowRadius: 18,
  },
  edgeShadow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    shadowColor: 'rgba(255,255,255,0.85)',
    shadowOffset: { width: -2, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
  },
  topGlow: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    top: -30,
    right: -60,
    opacity: 0.4,
  },
  midGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: 220,
    left: -90,
    opacity: 0.34,
  },
  bottomGlow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    bottom: -120,
    right: -80,
    opacity: 0.32,
  },
});
