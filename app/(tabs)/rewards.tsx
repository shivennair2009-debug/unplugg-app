import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, Text, View, ScrollView } from 'react-native';

import { LiquidGlassPanel, LiquidPill } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';

export default function MindGardenScreen() {
  const { gardenState, focusSessionsCompleted, rewardMinutes } = useAppState();

  const ecosystem = [
    { name: 'Focus Trees', count: gardenState.trees, icon: 'tree' as const, color: '#00674F', level: 3 },
    { name: 'Clarity Rivers', count: gardenState.rivers, icon: 'waves' as const, color: '#6B8EAD', level: 2 },
    { name: 'Peace Gardens', count: gardenState.gardens, icon: 'flower-tulip' as const, color: '#C19B76', level: 1 },
    { name: 'Discipline Mounts', count: gardenState.mountains, icon: 'terrain' as const, color: '#A5A5A5', level: 4 },
    { name: 'Deep Work Temples', count: gardenState.temples, icon: 'pillar' as const, color: '#C19B76', level: 5 },
  ];

  return (
    <ScreenShell>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Mind Garden</Text>
          <Text style={styles.subtitle}>A living reflection of your discipline</Text>
        </View>

        <LiquidGlassPanel style={styles.gardenVisualCard}>
          <View style={styles.isometricGrid}>
            {ecosystem.map((item, index) => (
              <View 
                key={item.name} 
                style={[
                  styles.isometricBlock, 
                  { 
                    backgroundColor: item.color + '15',
                    borderColor: item.color + '40',
                    transform: [
                      { rotateX: '60deg' },
                      { rotateZ: '-45deg' },
                      { translateZ: item.level * 10 } as any, // Pseudo-3D translation
                      { scale: 1.1 }
                    ],
                    zIndex: ecosystem.length - index
                  }
                ]}
              >
                <View style={[styles.blockShadow, { backgroundColor: item.color + '30' }]} />
                <View style={styles.blockContent}>
                  <MaterialCommunityIcons color={item.color} name={item.icon} size={32} />
                  <Text style={[styles.blockCount, { color: item.color }]}>{item.count}</Text>
                </View>
                <Text style={styles.blockName}>{item.name}</Text>
              </View>
            ))}
          </View>

          <View style={styles.pollutionBar}>
            <View style={styles.pollutionHeader}>
              <Text style={styles.pollutionLabel}>Garden Pollution</Text>
              <Text style={styles.pollutionValue}>{gardenState.pollution}%</Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${gardenState.pollution}%`, backgroundColor: '#A5A5A5' }]} />
            </View>
            <Text style={styles.pollutionDesc}>High distraction periods create toxic mist.</Text>
          </View>
        </LiquidGlassPanel>

        <Text style={styles.sectionHeader}>MILESTONES</Text>
        <View style={styles.statsRow}>
          <LiquidGlassPanel style={styles.statCard}>
            <Text style={styles.statValue}>{focusSessionsCompleted}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </LiquidGlassPanel>
          <LiquidGlassPanel style={styles.statCard}>
            <Text style={styles.statValue}>{rewardMinutes}m</Text>
            <Text style={styles.statLabel}>Bonus Earned</Text>
          </LiquidGlassPanel>
        </View>

        <Text style={styles.sectionHeader}>CREATURES & REWARDS</Text>
        <LiquidGlassPanel style={styles.unlockCard}>
          <View style={styles.unlockRow}>
            <View style={styles.lockIcon}>
              <MaterialCommunityIcons color={Colors.light.muted} name="lock-outline" size={20} />
            </View>
            <View style={styles.unlockInfo}>
              <Text style={styles.unlockTitle}>Golden Phoenix</Text>
              <Text style={styles.unlockRequirement}>Unlock at 50 Focus Trees</Text>
            </View>
            <LiquidPill label="Locked" />
          </View>
          <View style={styles.separator} />
          <View style={styles.unlockRow}>
            <View style={styles.lockIcon}>
              <MaterialCommunityIcons color={Colors.light.muted} name="lock-outline" size={20} />
            </View>
            <View style={styles.unlockInfo}>
              <Text style={styles.unlockTitle}>Emerald Dragon</Text>
              <Text style={styles.unlockRequirement}>Unlock at 5 Discipline Mountains</Text>
            </View>
            <LiquidPill label="Locked" />
          </View>
        </LiquidGlassPanel>
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  title: {
    color: Colors.light.text,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    marginTop: 2,
  },
  gardenVisualCard: {
    marginTop: 20,
    padding: 20,
    gap: 32,
    minHeight: 380,
    justifyContent: 'space-between',
  },
  isometricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
  },
  isometricBlock: {
    width: 80,
    height: 80,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 10, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  blockShadow: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    width: '100%',
    height: '100%',
    borderRadius: 12,
    zIndex: -1,
  },
  blockContent: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotateZ: '45deg' }, { rotateX: '-60deg' }], // Counter-rotate content
  },
  blockCount: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
    marginTop: -4,
  },
  blockName: {
    position: 'absolute',
    bottom: -25,
    color: Colors.light.muted,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    transform: [{ rotateZ: '45deg' }, { rotateX: '-60deg' }],
    width: 80,
    textAlign: 'center',
  },
  pollutionBar: {
    gap: 8,
  },
  pollutionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pollutionLabel: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  pollutionValue: {
    color: Colors.light.muted,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.track,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  pollutionDesc: {
    color: Colors.light.muted,
    fontSize: 11,
    fontStyle: 'italic',
  },
  sectionHeader: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 4,
    marginTop: 24,
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    paddingVertical: 18,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    color: Colors.light.text,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  statLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  unlockCard: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    gap: 14,
  },
  lockIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockInfo: {
    flex: 1,
    gap: 2,
  },
  unlockTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '600',
  },
  unlockRequirement: {
    color: Colors.light.muted,
    fontSize: 12,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.light.hairline,
  },
});
