import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator } from 'react-native';

import { LiquidGlassPanel, LiquidPill } from '@/components/liquid-glass';
import { ScreenShell } from '@/components/screen-shell';
import { UsageDonut } from '@/components/usage-donut';
import { Colors, Fonts } from '@/constants/theme';
import { useAppState } from '@/providers/app-state';
import { generateDopamineAnalysis } from '@/lib/gemini';

function formatMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }

  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}

function sectionHeader(text: string) {
  return <Text style={styles.sectionHeader}>{text}</Text>;
}

export default function HomeScreen() {
  const palette = Colors.light;
  const { 
    blockedApps, 
    focusMinutesSaved, 
    rewardMinutes, 
    todayTotalMinutes, 
    trackedApps, 
    yesterdayTotalMinutes,
    relapsePattern,
    potentialHoursLost,
    actualHoursSaved,
    aiInsights,
    gardenState,
    focusSessionsCompleted
  } = useAppState();

  const [dynamicSummary, setDynamicSummary] = useState(aiInsights.analysisSummary);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    async function fetchAi() {
      setLoadingAi(true);
      const result = await generateDopamineAnalysis(focusSessionsCompleted, gardenState.pollution, gardenState.trees);
      setDynamicSummary(result);
      setLoadingAi(false);
    }
    fetchAi();
  }, [focusSessionsCompleted, gardenState.pollution, gardenState.trees]);

  const topApps = [...trackedApps].sort((left, right) => right.todayMinutes - left.todayMinutes).slice(0, 5);
  const socialMinutes = trackedApps
    .filter((app) => app.category === 'Social')
    .reduce((sum, app) => sum + app.todayMinutes, 0);
  const entertainmentMinutes = trackedApps
    .filter((app) => app.category === 'Entertainment')
    .reduce((sum, app) => sum + app.todayMinutes, 0);
  const productivityMinutes = trackedApps
    .filter((app) => app.category === 'Productivity')
    .reduce((sum, app) => sum + app.todayMinutes, 0);
  const otherMinutes = trackedApps
    .filter((app) => app.category === 'Other')
    .reduce((sum, app) => sum + app.todayMinutes, 0);
  
  const trend = Math.round(((todayTotalMinutes - yesterdayTotalMinutes) / yesterdayTotalMinutes) * 100);
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const morning = new Date().getHours() < 12;
  const heroSegments = [
    { color: palette.forest, value: socialMinutes },
    { color: palette.amber, value: entertainmentMinutes },
    { color: palette.accent, value: productivityMinutes },
    { color: palette.other, value: otherMinutes },
  ];
  const cards = [
    { value: `${blockedApps.length}`, label: 'blocked apps' },
    { value: `${rewardMinutes}m`, label: 'bonus time' },
    { value: `${focusMinutesSaved}m`, label: 'saved' },
    { value: topApps[0] ? `${topApps[0].remainingMinutes}m` : '0m', label: 'left on top app' },
  ];

  return (
    <ScreenShell>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Text style={styles.greeting}>{morning ? 'Good morning' : 'Good evening'}</Text>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>

        <LiquidGlassPanel style={styles.aiHeroCard}>
          <View style={styles.aiBadgeRow}>
            <LiquidPill label="AI DOPAMINE ANALYST" />
            <View style={[styles.brainStateTag, { backgroundColor: '#E9F5EF' }]}>
              <Text style={styles.brainStateText}>{aiInsights.brainState}</Text>
            </View>
          </View>
          
          <View style={styles.aiMainContent}>
            <View style={styles.aiScoreCircle}>
              <Text style={styles.aiScoreValue}>{aiInsights.attentionScore}</Text>
              <Text style={styles.aiScoreLabel}>FOCUS SCORE</Text>
            </View>
            <View style={styles.aiInsightBox}>
              <Text style={styles.aiInsightTitle}>Critical Pattern Detected</Text>
              <Text style={styles.aiInsightText}>
                Your brain enters high-dopamine mode after <Text style={styles.aiHighlight}>{aiInsights.dopamineModeTime}</Text>.
              </Text>
              <Text style={styles.aiInsightText}>
                Distraction trigger: <Text style={styles.aiHighlight}>{aiInsights.triggerSource}</Text>.
              </Text>
            </View>
          </View>

          <View style={styles.aiDivider} />
          {loadingAi ? (
            <ActivityIndicator size="small" color="#C19B76" style={{ alignSelf: 'flex-start' }} />
          ) : (
            <Text style={styles.aiSummary}>{dynamicSummary}</Text>
          )}
        </LiquidGlassPanel>

        {sectionHeader('ATTENTION FLOW')}
        <LiquidGlassPanel style={styles.heroCard}>
          <UsageDonut totalLabel={formatMinutes(todayTotalMinutes)} sublabel="today" segments={heroSegments} />
          <LiquidPill label={`${trend >= 0 ? '+' : '-'} ${Math.abs(trend)}% vs yesterday`} />
        </LiquidGlassPanel>

        {sectionHeader('RELAPSE MAP')}
        <LiquidGlassPanel style={styles.relapseCard}>
          <View style={styles.relapseHeader}>
            <Text style={styles.relapseTitle}>Trigger Window Identified</Text>
            <Text style={styles.relapseTime}>{aiInsights.dopamineModeTime} – 1 AM</Text>
          </View>
          <View style={styles.spikeGrid}>
            {relapsePattern.map((point) => (
              <View key={point.hour} style={styles.spikeCol}>
                <View style={[styles.spikeFill, { height: point.spike * 60, backgroundColor: point.spike > 0.7 ? '#A5A5A5' : palette.accent }]} />
                <Text style={styles.spikeLabel}>{point.hour}h</Text>
              </View>
            ))}
          </View>
          <Text style={styles.relapseInfo}>Relapse risk spikes after tuition and late night.</Text>
        </LiquidGlassPanel>

        {sectionHeader('GHOST MODE')}
        <LiquidGlassPanel style={styles.ghostCard}>
          <View style={styles.ghostRow}>
            <View style={styles.ghostInfo}>
              <Text style={styles.ghostTitle}>Your Potential Self</Text>
              <Text style={styles.ghostDesc}>What life could have been today</Text>
            </View>
            <View style={styles.ghostValueContainer}>
              <Text style={[styles.ghostValue, { color: '#A5A5A5' }]}>-{potentialHoursLost}h</Text>
              <Text style={styles.ghostSublabel}>lost to scroll</Text>
            </View>
          </View>
          <View style={styles.separator} />
          <View style={styles.ghostRow}>
            <View style={styles.ghostInfo}>
              <Text style={styles.ghostTitle}>Your Current State</Text>
              <Text style={styles.ghostDesc}>Attention recovered today</Text>
            </View>
            <View style={styles.ghostValueContainer}>
              <Text style={[styles.ghostValue, { color: palette.accent }]}>+{actualHoursSaved.toFixed(1)}h</Text>
              <Text style={styles.ghostSublabel}>saved</Text>
            </View>
          </View>
          <View style={styles.potentialIndicator}>
            <MaterialCommunityIcons color={palette.accent} name="auto-fix" size={16} />
            <Text style={styles.potentialText}>You are 65% closer to your focus peak.</Text>
          </View>
        </LiquidGlassPanel>

        {sectionHeader('SNAPSHOTS')}
        <View style={styles.statsGrid}>
          {cards.map((card) => (
            <LiquidGlassPanel key={card.label} style={styles.statCard}>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </LiquidGlassPanel>
          ))}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingTop: 4,
    marginBottom: 10,
  },
  greeting: {
    color: Colors.light.muted,
    fontSize: 14,
    fontWeight: '500',
  },
  date: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  aiHeroCard: {
    padding: 20,
    gap: 16,
    marginBottom: 10,
  },
  aiBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brainStateTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  brainStateText: {
    color: '#00674F',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  aiMainContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  aiScoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#00674F',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  aiScoreValue: {
    color: Colors.light.text,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  aiScoreLabel: {
    color: Colors.light.muted,
    fontSize: 8,
    fontWeight: '700',
  },
  aiInsightBox: {
    flex: 1,
    gap: 4,
  },
  aiInsightTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  aiInsightText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  aiHighlight: {
    color: '#C19B76',
    fontWeight: '700',
  },
  aiDivider: {
    height: 1,
    backgroundColor: Colors.light.hairline,
  },
  aiSummary: {
    color: Colors.light.muted,
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  heroCard: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    marginBottom: 10,
  },
  sectionHeader: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    paddingHorizontal: 4,
    marginTop: 20,
    marginBottom: 8,
  },
  relapseCard: {
    padding: 16,
    gap: 16,
  },
  relapseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  relapseTitle: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  relapseTime: {
    color: '#C19B76',
    fontSize: 13,
    fontWeight: '700',
  },
  spikeGrid: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 80,
    paddingHorizontal: 4,
  },
  spikeCol: {
    alignItems: 'center',
    gap: 6,
  },
  spikeFill: {
    width: 24,
    borderRadius: 6,
  },
  spikeLabel: {
    color: Colors.light.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  relapseInfo: {
    color: Colors.light.muted,
    fontSize: 12,
    fontStyle: 'italic',
  },
  ghostCard: {
    padding: 16,
    gap: 12,
  },
  ghostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ghostInfo: {
    gap: 2,
  },
  ghostTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '600',
  },
  ghostDesc: {
    color: Colors.light.muted,
    fontSize: 12,
  },
  ghostValueContainer: {
    alignItems: 'flex-end',
  },
  ghostValue: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  ghostSublabel: {
    color: Colors.light.muted,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  potentialIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E9F5EF',
    padding: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  potentialText: {
    color: '#00674F',
    fontSize: 12,
    fontWeight: '600',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.light.hairline,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48.5%',
    minHeight: 86,
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  statValue: {
    color: Colors.light.text,
    fontSize: 26,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
