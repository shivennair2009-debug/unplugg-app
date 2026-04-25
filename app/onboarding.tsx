import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LiquidGlassButton, LiquidGlassPanel, LiquidPill } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

const GOAL_OPTIONS = [15, 30, 45, 60];

export default function OnboardingScreen() {
  const {
    appCatalog,
    blockedAppIds,
    completeOnboarding,
    focusGoalMinutes,
    rewardMinutes,
    setFocusGoalMinutes,
    toggleBlockedApp,
  } = useAppState();
  const [step, setStep] = useState(0);

  function nextStep() {
    if (step === 5) {
      completeOnboarding();
      router.replace('/(tabs)');
      return;
    }

    setStep((current) => current + 1);
  }

  function previousStep() {
    setStep((current) => Math.max(0, current - 1));
  }

  return (
    <ScreenShell>
      <View style={styles.topBar}>
        <Text style={styles.stepText}>STEP {step + 1}</Text>
        <LiquidPill label={`${blockedAppIds.length} selected`} />
      </View>

      {step === 0 ? (
        <LiquidGlassPanel style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons color="#00674F" name="leaf-circle-outline" size={32} />
          </View>
          <Text style={styles.heroTitle}>UNPLUGG</Text>
          <Text style={styles.heroSubtitle}>Attention Recovery System</Text>
          <View style={styles.chipRow}>
            <LiquidPill label="Garden" />
            <LiquidPill label="Focus" />
            <LiquidPill label="Recovery" />
          </View>
        </LiquidGlassPanel>
      ) : null}

      {step === 1 ? (
        <LiquidGlassPanel style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons color="#00674F" name="cube-outline" size={32} />
          </View>
          <Text style={styles.heroTitle}>MIND GARDEN</Text>
          <Text style={styles.heroSubtitle}>Deep 3D Gamification</Text>
          <Text style={styles.featureText}>Every time you complete a focus session, you instantly grow 3D isometric trees, rivers, and mountains.</Text>
          <Text style={styles.featureText}>Break a session? Your garden gets polluted.</Text>
        </LiquidGlassPanel>
      ) : null}

      {step === 2 ? (
        <LiquidGlassPanel style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons color="#00674F" name="brain" size={32} />
          </View>
          <Text style={styles.heroTitle}>ZEN & AI</Text>
          <Text style={styles.heroSubtitle}>Uncompromising Recovery</Text>
          <Text style={styles.featureText}>Engage ZEN MODE to completely black out your phone screen.</Text>
          <Text style={styles.featureText}>Our Gemini-powered Dopamine Analyst will rigorously review your attention span every day.</Text>
        </LiquidGlassPanel>
      ) : null}

      {step === 3 ? (
        <>
          <Text style={styles.sectionHeader}>PICK APPS</Text>
          <View style={styles.grid}>
            {appCatalog.map((app) => {
              const selected = blockedAppIds.includes(app.id);

              return (
                <Pressable key={app.id} onPress={() => toggleBlockedApp(app.id)} style={styles.gridItem}>
                  <LiquidGlassPanel style={[styles.appCard, selected ? styles.selectedCard : undefined]}>
                    <View style={[styles.appIcon, { backgroundColor: app.accent }]}>
                      <MaterialCommunityIcons color="#FFFFFF" name={app.icon} size={18} />
                    </View>
                    <Text style={styles.appName}>{app.name}</Text>
                  </LiquidGlassPanel>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <Text style={styles.sectionHeader}>SESSION LENGTH</Text>
          <View style={styles.goalRow}>
            {GOAL_OPTIONS.map((minutes) => (
              <Pressable key={minutes} onPress={() => setFocusGoalMinutes(minutes)} style={styles.goalPress}>
                <LiquidGlassPanel style={[styles.goalCard, focusGoalMinutes === minutes ? styles.selectedCard : undefined]}>
                  <Text style={styles.goalValue}>{minutes}</Text>
                  <Text style={styles.goalLabel}>min</Text>
                </LiquidGlassPanel>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {step === 5 ? (
        <>
          <Text style={styles.sectionHeader}>READY</Text>
          <View style={styles.summaryRow}>
            <LiquidGlassPanel style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{blockedAppIds.length}</Text>
              <Text style={styles.summaryLabel}>apps</Text>
            </LiquidGlassPanel>
            <LiquidGlassPanel style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{focusGoalMinutes}m</Text>
              <Text style={styles.summaryLabel}>focus</Text>
            </LiquidGlassPanel>
            <LiquidGlassPanel style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{rewardMinutes}m</Text>
              <Text style={styles.summaryLabel}>bonus</Text>
            </LiquidGlassPanel>
          </View>
        </>
      ) : null}

      <View style={styles.footer}>
        {step > 0 ? <LiquidGlassButton label="Back" onPress={previousStep} style={styles.footerButton} /> : <View style={styles.footerSpacer} />}
        <LiquidGlassButton label={step === 5 ? 'Open app' : 'Next'} onPress={nextStep} style={styles.footerButton} />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepText: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 24,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: Colors.light.text,
    fontSize: 30,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  heroSubtitle: {
    color: Colors.light.muted,
    fontSize: 14,
    fontWeight: '600',
    marginTop: -8,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 10,
  },
  featureText: {
    color: Colors.light.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionHeader: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: '48.5%',
  },
  appCard: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  selectedCard: {
    borderWidth: 1,
    borderColor: Colors.light.highlight,
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  goalRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  goalPress: {
    width: '48.5%',
  },
  goalCard: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  goalValue: {
    color: Colors.light.text,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  goalLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    gap: 6,
  },
  summaryValue: {
    color: Colors.light.text,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  summaryLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
  },
  footerButton: {
    flex: 1,
  },
  footerSpacer: {
    flex: 1,
  },
});
