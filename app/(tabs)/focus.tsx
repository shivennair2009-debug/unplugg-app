import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LiquidGlassButton, LiquidGlassPanel, LiquidPill } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

const PRESETS = [15, 30, 45, 60];

export default function FocusScreen() {
  const { activeShield, blockedApps, focusGoalMinutes, focusMinutesSaved, toggleShield, setFocusGoalMinutes, exchangeFocusForReward, unlockDelay, pendingUnlockId, unlockedApps } = useAppState();
  const [timeLeft, setTimeLeft] = useState(focusGoalMinutes * 60);

  useEffect(() => {
    setTimeLeft(focusGoalMinutes * 60);
  }, [focusGoalMinutes]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (activeShield && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (activeShield && timeLeft === 0) {
      toggleShield(false); // Auto-end when complete
    }
    return () => clearInterval(interval);
  }, [activeShield, timeLeft, toggleShield]);

  const displayMinutes = Math.floor(timeLeft / 60);
  const displaySeconds = timeLeft % 60;
  const timeString = `${displayMinutes}:${displaySeconds.toString().padStart(2, '0')}`;

  return (
    <ScreenShell>
      <View style={styles.topBar}>
        <Text style={styles.eyebrow}>FOCUS</Text>
        <LiquidPill label={activeShield ? 'live' : 'ready'} />
      </View>

      <LiquidGlassPanel style={styles.heroCard}>
        <Text style={styles.heroNumber}>{activeShield ? timeString : `${focusGoalMinutes}m`}</Text>
        <Text style={styles.heroLabel}>{activeShield ? 'time remaining' : 'shield length'}</Text>
      </LiquidGlassPanel>

      <View style={styles.presetRow}>
        {PRESETS.map((minutes) => {
          const selected = focusGoalMinutes === minutes;

          return (
            <Pressable key={minutes} onPress={() => setFocusGoalMinutes(minutes)} style={styles.presetPress}>
              <LiquidGlassPanel style={[styles.presetCard, selected ? styles.presetCardActive : undefined]}>
                <Text style={styles.presetValue}>{minutes}</Text>
              </LiquidGlassPanel>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actionRow}>
        <LiquidGlassButton 
          label={activeShield ? 'End session' : 'Start Focus'} 
          onPress={() => toggleShield(false)} 
          style={{ flex: 1 }} 
        />
        {!activeShield && (
          <LiquidGlassButton 
            label="ZEN MODE" 
            onPress={() => toggleShield(true)} 
            style={styles.zenButton} 
          />
        )}
      </View>

      <Text style={styles.sectionHeader}>BLOCKED APPS</Text>
      <LiquidGlassPanel style={styles.listCard}>
        {blockedApps.map((app, index) => (
          <View key={app.id}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: app.accent }]}>
                <MaterialCommunityIcons color="#FFFFFF" name={app.icon} size={16} />
              </View>
              <Text style={styles.rowName}>{app.name}</Text>
              <Text style={styles.rowMeta}>+{app.bonusMinutes}m</Text>
            </View>
            <View style={styles.exchangeRow}>
              <Text style={styles.exchangeText}>
                {unlockedApps[app.id] 
                  ? `UNLOCKED: ${Math.ceil((new Date(unlockedApps[app.id]).getTime() - new Date().getTime()) / 60000)}m left`
                  : `Earn 10 mins on ${app.name} for 1 hr Focus`}
              </Text>
              {!unlockedApps[app.id] && (
                <Pressable 
                  style={[
                    styles.exchangeBtn, 
                    (focusMinutesSaved < 60 || (pendingUnlockId && pendingUnlockId !== app.id)) && styles.exchangeBtnDisabled,
                    pendingUnlockId === app.id && styles.exchangeBtnActive
                  ]}
                  onPress={() => exchangeFocusForReward(app.id)}
                  disabled={focusMinutesSaved < 60 || !!pendingUnlockId}
                >
                  <Text style={styles.exchangeBtnText}>
                    {pendingUnlockId === app.id ? (unlockDelay === 0 ? 'Pick' : `${unlockDelay}s...`) : 'Unlock'}
                  </Text>
                </Pressable>
              )}
            </View>
            {pendingUnlockId === app.id && unlockDelay === 0 && (
              <View style={styles.choiceRow}>
                <Pressable onPress={() => exchangeFocusForReward(app.id, 2)} style={styles.choiceBtn}><Text style={styles.choiceText}>2m</Text></Pressable>
                <Pressable onPress={() => exchangeFocusForReward(app.id, 5)} style={styles.choiceBtn}><Text style={styles.choiceText}>5m</Text></Pressable>
                <Pressable onPress={() => exchangeFocusForReward(app.id, 10)} style={styles.choiceBtn}><Text style={styles.choiceText}>10m</Text></Pressable>
              </View>
            )}
            {index < blockedApps.length - 1 ? <View style={styles.separator} /> : null}
          </View>
        ))}
      </LiquidGlassPanel>

      {activeShield?.isZenMode && (
        <View style={styles.zenOverlay}>
          <Text style={styles.zenTitle}>ZEN MODE</Text>
          <Text style={styles.zenTimer}>{timeString}</Text>
          <Text style={styles.zenSubtitle}>All distractions blocked. Put your phone face down.</Text>
          <Pressable onPress={() => toggleShield(false)} style={styles.zenExit}>
            <Text style={styles.zenExitText}>Exit Zen Mode</Text>
          </Pressable>
        </View>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 6,
  },
  heroNumber: {
    color: Colors.light.text,
    fontSize: 40,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    fontVariant: ['tabular-nums'],
  },
  heroLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
  },
  presetPress: {
    flex: 1,
  },
  presetCard: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  presetCardActive: {
    borderWidth: 1,
    borderColor: Colors.light.highlight,
  },
  presetValue: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  listCard: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  row: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowName: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '600',
  },
  rowMeta: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.light.hairline,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  zenButton: {
    flex: 1,
    backgroundColor: 'rgba(193, 155, 118, 0.1)',
    borderColor: '#C19B76',
    borderWidth: 1,
  },
  exchangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 38,
    paddingRight: 8,
    paddingBottom: 10,
    marginTop: -4,
  },
  exchangeText: {
    color: Colors.light.muted,
    fontSize: 11,
  },
  exchangeBtn: {
    backgroundColor: '#00674F',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  exchangeBtnDisabled: {
    backgroundColor: Colors.light.track,
  },
  exchangeBtnActive: {
    backgroundColor: '#C19B76',
  },
  exchangeBtnText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  zenOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#050D0A',
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  zenTitle: {
    color: '#C19B76',
    fontSize: 14,
    letterSpacing: 4,
    fontWeight: '700',
  },
  zenTimer: {
    color: '#FFFFFF',
    fontSize: 80,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
    fontVariant: ['tabular-nums'],
  },
  zenSubtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    maxWidth: 240,
    textAlign: 'center',
    lineHeight: 22,
  },
  zenExit: {
    marginTop: 40,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  zenExitText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 8,
    paddingLeft: 38,
    paddingBottom: 12,
    marginTop: -4,
  },
  choiceBtn: {
    backgroundColor: '#C19B76',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  choiceText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  }
});
