import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { LiquidGlassPanel } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

export default function SettingsScreen() {
  const { appCatalog, blockedAppIds, toggleBlockedApp } = useAppState();

  return (
    <ScreenShell>
      <Text style={styles.sectionHeader}>BLOCK LIST</Text>
      <LiquidGlassPanel style={styles.listCard}>
        {appCatalog.map((app, index) => {
          const enabled = blockedAppIds.includes(app.id);

          return (
            <View key={app.id}>
              <Pressable onPress={() => toggleBlockedApp(app.id)} style={styles.row}>
                <View style={[styles.icon, { backgroundColor: app.accent }]}>
                  <MaterialCommunityIcons color="#FFFFFF" name={app.icon} size={16} />
                </View>
                <Text style={styles.rowName}>{app.name}</Text>
                <Switch onValueChange={() => toggleBlockedApp(app.id)} value={enabled} />
              </Pressable>
              {index < appCatalog.length - 1 ? <View style={styles.separator} /> : null}
            </View>
          );
        })}
      </LiquidGlassPanel>

      <Text style={styles.sectionHeader}>EMOTIONAL CONNECTION</Text>
      <LiquidGlassPanel style={styles.listCard}>
        <Pressable onPress={() => router.push('/letters' as any)} style={styles.row}>
          <View style={[styles.icon, { backgroundColor: '#C19B76' }]}>
            <MaterialCommunityIcons color="#FFFFFF" name="email-outline" size={16} />
          </View>
          <Text style={styles.rowName}>Letter to Future Self</Text>
          <MaterialCommunityIcons color={Colors.light.muted} name="chevron-right" size={20} />
        </Pressable>
      </LiquidGlassPanel>

      <Text style={styles.sectionHeader}>RULES</Text>
      <View style={styles.ruleRow}>
        <LiquidGlassPanel style={styles.ruleCard}>
          <Text style={styles.ruleValue}>+10m</Text>
          <Text style={styles.ruleLabel}>per hour away</Text>
        </LiquidGlassPanel>
        <LiquidGlassPanel style={styles.ruleCard}>
          <Text style={styles.ruleValue}>+60m</Text>
          <Text style={styles.ruleLabel}>max bonus</Text>
        </LiquidGlassPanel>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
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
    height: 52,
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
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.light.hairline,
  },
  ruleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ruleCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    gap: 6,
  },
  ruleValue: {
    color: Colors.light.text,
    fontSize: 26,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  ruleLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
